const colors = ['#4f46e5', '#7c3aed', '#0891b2', '#16a34a', '#ea580c', '#db2777'];

// Round circle with the first letter of the name
export default function Avatar({ name = '?', size = 40 }) {
  const color = colors[name.length % colors.length];
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.42, background: color }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
