// src/config/database.ts
import sqlBridge from 'msnodesqlv8'

// String de conexión nativo de Windows para tu instancia local
const connectionString = 'Driver={SQL Server};Server=ANDRESASUS\\SQLEXPRESS;Database=PollosCopacabana_DW;Trusted_Connection=yes;'

// Creamos una promesa para manejar la conexión de forma asíncrona compatible con tus casos de uso
const poolPromise = new Promise<any>((resolve, reject) => {
  sqlBridge.open(connectionString, (err, connection) => {
    // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
    if (err) {
      console.error('Error crítico en la conexión por Windows Authentication Nativa:', err)
      reject(err)
      process.exit(1)
    } else {
      console.log('Conectado exitosamente mediante Windows Authentication REAL (msnodesqlv8) a PollosCopacabana_DW')
      resolve(connection)
    }
  })
})

export { poolPromise }
