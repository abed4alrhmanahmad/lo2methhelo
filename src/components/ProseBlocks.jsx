// Renders a structured content array (h2 / p / ul) from the CMS into the
// existing `.prose` layout. Keeps page typography identical to the originals.
export default function ProseBlocks({ blocks = [] }) {
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        if (b.type === 'h2') return <h2 key={i}>{b.text}</h2>
        if (b.type === 'ul') {
          return (
            <ul key={i}>
              {(b.items || []).map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          )
        }
        return <p key={i}>{b.text}</p>
      })}
    </div>
  )
}
