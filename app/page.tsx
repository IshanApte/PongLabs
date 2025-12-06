import PongCanvas from './components/PongCanvas'


export default function Home() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        backgroundColor: '#000000',
      }}
    >
      <h1
        style={{
          fontFamily: '"Courier New", "Courier", "Lucida Console", monospace',
          fontSize: '48px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '30px',
          textTransform: 'uppercase',
          letterSpacing: '4px',
        }}
      >
        PongLabs
      </h1>
      <div
        style={{
          display: 'flex',
          gap: '20px',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        <div>
          <PongCanvas />
        </div>
      </div>
    </div>
  )
}

