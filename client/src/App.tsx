import { useEffect, useRef } from "react";
import { Game } from "./components/Game";

function App() {
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (gameRef.current) {
      const game = new Game(gameRef.current);
      return () => {
        game.destroy();
      };
    }
  }, []);

  return (
    <div 
      ref={gameRef}
      style={{ 
        width: '100vw', 
        height: '100vh', 
        position: 'relative', 
        overflow: 'hidden',
        margin: 0,
        padding: 0
      }}
    />
  );
}

export default App;
