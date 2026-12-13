export default function AliasAvatar({ alias = "quiet stranger", size = 34 }) {
  const tone = [...alias].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 4;
  return <span className={`alias-avatar avatar-tone-${tone}`} style={{ width: size, height: size }} aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="10" stroke="currentColor" strokeWidth="1.1" opacity=".65"/><ellipse cx="18" cy="18" rx="15" ry="6" stroke="currentColor" strokeWidth="1.1" transform={`rotate(${[-35,35,-55,55][tone]} 18 18)`}/><circle cx={tone % 2 ? 23 : 13} cy={tone < 2 ? 12 : 24} r="2.5" fill="currentColor"/></svg></span>;
}
