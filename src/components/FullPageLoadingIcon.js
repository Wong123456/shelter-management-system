import { Ring } from "ldrs/react";
import "ldrs/react/Ring.css";

export function FullPageRing() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(255,255,255,0.5)',
      zIndex: 2000000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <Ring size="70" stroke="7" color="var(--bs-primary)" />
    </div>
  )
}