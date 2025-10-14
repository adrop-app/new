'use client';

export default function Debug2FA() {
  const checkStorage = () => {
    if (typeof window !== 'undefined') {
      const saved2FA = localStorage.getItem('user2FA');
      console.log('Current 2FA in localStorage:', saved2FA);
      alert('2FA Storage: ' + (saved2FA || 'empty'));
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Debug 2FA Storage</h1>
      <button onClick={checkStorage}>Check 2FA Storage</button>
    </div>
  );
}
