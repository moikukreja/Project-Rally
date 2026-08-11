/** Fixed aurora background — layered coloured blobs behind all content. */
export default function Background() {
  return (
    <div className="aurora" aria-hidden="true">
      <div
        className="aurora-blob"
        style={{ width: 460, height: 460, top: '-8%', left: '4%', background: 'rgba(34,211,238,0.5)' }}
      />
      <div
        className="aurora-blob"
        style={{ width: 520, height: 520, top: '2%', right: '2%', background: 'rgba(168,85,247,0.42)', animationDelay: '-8s' }}
      />
      <div
        className="aurora-blob"
        style={{ width: 400, height: 400, bottom: '-12%', left: '38%', background: 'rgba(163,230,53,0.28)', animationDelay: '-14s' }}
      />
    </div>
  );
}
