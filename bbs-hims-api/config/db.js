import sql from 'mssql/msnodesqlv8.js'

const { DB_DRIVER, DB_SERVER, DB_NAME } = process.env

/* Windows Authentication: SQL Server logs in with the Windows account that runs Node,
   the same account you use in SSMS, so no user name or password is needed */
const config = {
  connectionString: `Driver={${DB_DRIVER}};Server=${DB_SERVER};Database=${DB_NAME};Trusted_Connection=Yes;TrustServerCertificate=Yes;`,
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
}

let poolPromise = null

/* One shared connection pool for the whole API (opened on first use) */
const getPool = () => {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config).connect().catch((err) => {
      /* Let the next request try again instead of keeping a failed pool */
      poolPromise = null
      throw err
    })
  }
  return poolPromise
}

export { sql, getPool }