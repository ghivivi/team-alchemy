# Deploy su Azure — checklist

Esegui i comandi tu, con il tuo account Entra ID. Questa guida è la
sequenza minima dal repo "vuoto" all'app "live".

## Prerequisiti

- Account Azure con sottoscrizione (anche Free trial / Pay-As-You-Go).
- Account GitHub con il repo `ghivivi/team-alchemy` (o un fork tuo).
- Azure CLI installato (`az version` ≥ 2.60).
- Tenant Entra ID (lo stesso del tuo Azure).

## 1. Login e selezione subscription

```bash
az login
az account list --output table
az account set --subscription "<SUBSCRIPTION_NAME_O_ID>"
```

## 2. Provisioning risorse via Bicep

Crea il resource group e lancia il deployment. Scegli una password
robusta per l'admin SQL (≥12 char, mix maiuscole/minuscole/numeri/simboli).

```bash
RG=team-alchemy-rg
LOC=westeurope
az group create -n $RG -l $LOC

az deployment group create \
  -g $RG \
  -f infra/main.bicep \
  -p @infra/main.parameters.json \
  -p sqlAdminPassword='<PASSWORD_SQL_ADMIN>'
```

Output da appuntare:
- `sqlServerFqdn` (es. `teamalchemy-sql.database.windows.net`)
- `sqlDatabaseName`
- `staticWebAppName`
- `staticWebAppDefaultHostname` (es. `xxx.azurestaticapps.net`)

## 3. Registrazione dell'app in Entra ID (per l'auth utente di SWA)

Il tenant ID lo prendi da `az account show --query tenantId -o tsv`.
Il default hostname della SWA lo hai dall'output del deployment.

```bash
TENANT_ID=$(az account show --query tenantId -o tsv)
SWA_HOSTNAME='<staticWebAppDefaultHostname dal punto 2>'

az ad app create \
  --display-name 'Team Alchemy' \
  --sign-in-audience AzureADMyOrg \
  --web-redirect-uris "https://${SWA_HOSTNAME}/.auth/login/aad/callback"
```

Recupera l'`appId` (client ID) e crea un secret:

```bash
APP_ID=$(az ad app list --display-name 'Team Alchemy' --query '[0].appId' -o tsv)
CLIENT_SECRET=$(az ad app credential reset --id $APP_ID --query password -o tsv)
echo "TENANT_ID=$TENANT_ID"
echo "AAD_CLIENT_ID=$APP_ID"
echo "AAD_CLIENT_SECRET=$CLIENT_SECRET"
```

Poi sostituisci `<TENANT_ID>` in `staticwebapp.config.json` (riga
`openIdIssuer`) col valore reale e committa.

## 4. Application Settings della SWA

```bash
SWA_NAME='<staticWebAppName dal punto 2>'
SQL_FQDN='<sqlServerFqdn dal punto 2>'
DB_NAME='<sqlDatabaseName dal punto 2>'
SQL_USER='tasqladmin' # come da parameters.json
SQL_PWD='<PASSWORD_SQL_ADMIN del punto 2>'

DATABASE_URL="sqlserver://${SQL_FQDN}:1433;database=${DB_NAME};user=${SQL_USER};password=${SQL_PWD};encrypt=true;trustServerCertificate=false"

az staticwebapp appsettings set \
  --name $SWA_NAME -g $RG \
  --setting-names \
    DATABASE_URL="$DATABASE_URL" \
    AAD_CLIENT_ID="$APP_ID" \
    AAD_CLIENT_SECRET="$CLIENT_SECRET"
```

## 5. Migrazione schema Prisma

Crea le tabelle sul database Azure. Apri temporaneamente il firewall al
tuo IP per poter lanciare la migrazione dal tuo PC:

```bash
MY_IP=$(curl -s https://api.ipify.org)
az sql server firewall-rule create \
  -g $RG --server '<APPNAME>-sql' \
  -n DevWorkstation \
  --start-ip-address $MY_IP --end-ip-address $MY_IP

export DATABASE_URL="$DATABASE_URL"
npx prisma migrate deploy
```

(Quando hai finito puoi eliminare la regola firewall: `az sql server firewall-rule delete -g $RG --server '<APPNAME>-sql' -n DevWorkstation`).

## 6. Deployment token SWA → GitHub Secrets

```bash
TOKEN=$(az staticwebapp secrets list --name $SWA_NAME -g $RG --query 'properties.apiKey' -o tsv)
echo "AZURE_STATIC_WEB_APPS_API_TOKEN=$TOKEN"
```

Su GitHub, repository → Settings → Secrets and variables → Actions:

- `AZURE_STATIC_WEB_APPS_API_TOKEN` ← valore di `$TOKEN`
- `DATABASE_URL` ← stessa connection string del punto 4

## 7. Push su `main`

```bash
git push origin main
```

Il workflow `.github/workflows/azure-static-web-apps.yml` parte, esegue
test, build di Next.js e deploy. URL finale: `https://${SWA_HOSTNAME}`.

## Verifiche post-deploy

1. Apri l'URL della SWA → vedi la home con il pulsante **Accedi**.
2. Click su Accedi → flusso Entra ID → torni autenticato sulla home.
3. Crea un team, fai un primo rilevamento.
4. Logout → riprova con un secondo utente Entra ID → non vedi i team del primo.

## Limiti del Free tier (per non bruciarli)

- **Azure SQL Free**: 100k vCore-secondi/mese (≈ 14h con 2 vCore attivi).
  AutoPause è settato a 60 min. Se sfori, Azure mette il DB in pausa
  (`freeLimitExhaustionBehavior: AutoPause`). Riparte automaticamente
  il mese successivo.
- **SWA Free**: 100 GB bandwidth/mese, 250 MB app size (rispettato
  grazie a `output: 'standalone'`), no SLA, custom domain ammesso.

Se servono più risorse: SWA Standard ($9/mese) + SQL Serverless
pay-as-you-go (≈ $15/mese di base con AutoPause).
