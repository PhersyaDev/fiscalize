import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

// Robot image local
const robotImage = '/robot.png';

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

export function LoadingScreen({ onLoadingComplete }: LoadingScreenProps) {
  const [dots, setDots] = useState('');
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Animação dos pontos
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);

    // Timer para iniciar o fade-out
    const fadeOutTimer = setTimeout(() => {
      setIsExiting(true);
    }, 2200);

    // Timer para completar o loading após o fade-out
    const loadingTimer = setTimeout(() => {
      onLoadingComplete();
    }, 2800);

    return () => {
      clearInterval(dotsInterval);
      clearTimeout(fadeOutTimer);
      clearTimeout(loadingTimer);
    };
  }, [onLoadingComplete]);

  return (
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4"
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      <div className="text-center">
        {/* Robot Image with Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            y: [20, 0, -10, 0],
          }}
          transition={{ 
            duration: 1.5,
            times: [0, 0.4, 0.7, 1],
            ease: 'easeInOut',
          }}
          className="mb-8"
        >
          <motion.img
            src={robotImage}
            alt="Robot"
            className="mx-auto w-48 h-48 object-contain"
            animate={{ 
              y: [0, -15, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            }}
          />
        </motion.div>

        {/* Loading Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <h2 className="text-primary mb-2">Sistema de Notas Fiscais</h2>
          <p className="text-muted-foreground">
            Carregando sistema<span className="inline-block w-8 text-left">{dots}</span>
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-8 w-64 mx-auto"
        >
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 2.5, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
