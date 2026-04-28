// Team Alchemy — Bicep di provisioning idempotente
//
// Crea:
//   1. Azure SQL Server (logico) + Azure SQL Database con Free offer
//      (32 GB storage, 100k vCore-sec/mese, GP_S_Gen5_2, AutoPause).
//   2. Static Web Apps (Free tier) collegata al repo GitHub.
//
// Uso:
//   az group create -n team-alchemy-rg -l westeurope
//   az deployment group create \
//     -g team-alchemy-rg \
//     -f infra/main.bicep \
//     -p @infra/main.parameters.json \
//     -p sqlAdminPassword='<NUOVA_PASSWORD>'
//
// Output: connection string da copiare in SWA Application Settings come
// DATABASE_URL (vedi docs/deploy.md).

@description('Region delle risorse. SWA Free è disponibile in: westeurope, eastus2, eastasia, westus2, centralus.')
param location string = resourceGroup().location

@description('Prefisso univoco usato per nominare le risorse (lowercase, no caratteri speciali).')
@minLength(3)
@maxLength(20)
param appName string

@description('Login admin SQL Server.')
param sqlAdminLogin string

@description('Password admin SQL Server (passare via -p sqlAdminPassword=...).')
@secure()
param sqlAdminPassword string

@description('Nome del database. Lasciato a "team-alchemy" se non specificato.')
param dbName string = 'team-alchemy'

var sqlServerName = '${appName}-sql'
var swaName = '${appName}-swa'

resource sqlServer 'Microsoft.Sql/servers@2023-08-01-preview' = {
  name: sqlServerName
  location: location
  properties: {
    administratorLogin: sqlAdminLogin
    administratorLoginPassword: sqlAdminPassword
    minimalTlsVersion: '1.2'
    publicNetworkAccess: 'Enabled'
    version: '12.0'
  }
}

// Permette ad Azure services (incluso SWA) di connettersi.
resource allowAzureServices 'Microsoft.Sql/servers/firewallRules@2023-08-01-preview' = {
  parent: sqlServer
  name: 'AllowAllAzureIps'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

// Free offer: GP_S_Gen5_2, AutoPause attivo, 32 GB.
resource sqlDatabase 'Microsoft.Sql/servers/databases@2023-08-01-preview' = {
  parent: sqlServer
  name: dbName
  location: location
  sku: {
    name: 'GP_S_Gen5_2'
    tier: 'GeneralPurpose'
    family: 'Gen5'
    capacity: 2
  }
  properties: {
    collation: 'SQL_Latin1_General_CP1_CI_AS'
    maxSizeBytes: 34359738368 // 32 GB
    autoPauseDelay: 60
    minCapacity: json('0.5')
    requestedBackupStorageRedundancy: 'Local'
    useFreeLimit: true
    freeLimitExhaustionBehavior: 'AutoPause'
  }
}

resource staticWebApp 'Microsoft.Web/staticSites@2023-12-01' = {
  name: swaName
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {
    // repositoryUrl/branch lasciati vuoti: il collegamento al repo viene
    // configurato in un secondo momento da `az staticwebapp` (vedi
    // docs/deploy.md). Così il workflow GitHub Action lo gestiamo a mano,
    // senza che SWA ne generi uno autonomamente.
    branch: 'main'
    buildProperties: {
      appLocation: '/'
      outputLocation: ''
      skipGithubActionWorkflowGeneration: true
    }
  }
}

// Output utili per docs/deploy.md.
output sqlServerFqdn string = sqlServer.properties.fullyQualifiedDomainName
output sqlDatabaseName string = sqlDatabase.name
output staticWebAppName string = staticWebApp.name
output staticWebAppDefaultHostname string = staticWebApp.properties.defaultHostname

// Esempio di stringa di connessione (la password va sostituita in SWA App Settings):
output databaseUrlTemplate string = 'sqlserver://${sqlServer.properties.fullyQualifiedDomainName}:1433;database=${dbName};user=${sqlAdminLogin};password=<METTI_PASSWORD>;encrypt=true;trustServerCertificate=false'
