// CameraCapture.tsx - VERSÃO ULTRA-ROBUSTA
import { useState, useRef, useEffect } from 'react';
import { Camera, X, RotateCcw, Check, Upload, RefreshCw } from 'lucide-react';

interface CameraCaptureProps {
  photo: string | null;
  onPhotoCapture: (photo: string) => void;
  title: string;
  description: string;
  cameraMode?: 'user' | 'environment';
}

export function CameraCapture({ 
  photo, 
  onPhotoCapture, 
  title, 
  description,
  cameraMode: initialCameraMode = 'environment' 
}: CameraCaptureProps) {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [currentFacingMode, setCurrentFacingMode] = useState<'user' | 'environment'>(initialCameraMode);
  const [forceReady, setForceReady] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const readyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Forçar ready após timeout
  useEffect(() => {
    if (isCameraOpen && !isVideoReady && stream) {
      console.log('⏰ Iniciando timeout de 2 segundos para forçar ready');
      
      readyTimeoutRef.current = setTimeout(() => {
        console.log('🔔 TIMEOUT ATINGIDO - Forçando vídeo ready');
        setForceReady(true);
        setIsVideoReady(true);
      }, 2000); // 2 segundos
      
      return () => {
        if (readyTimeoutRef.current) {
          clearTimeout(readyTimeoutRef.current);
        }
      };
    }
  }, [isCameraOpen, isVideoReady, stream]);

  // Abrir câmera
  const openCamera = async (facingMode: 'user' | 'environment' = currentFacingMode) => {
    try {
      setError('');
      setIsVideoReady(false);
      setForceReady(false);
      
      console.log('═══════════════════════════════');
      console.log('📸 INICIANDO CÂMERA');
      console.log('Modo solicitado:', facingMode);
      console.log('═══════════════════════════════');
      
      // Parar stream anterior
      if (stream) {
        console.log('🛑 Parando stream anterior');
        stream.getTracks().forEach(track => track.stop());
      }

      // TENTATIVA 1: Com facingMode ideal
      let mediaStream: MediaStream | null = null;
      
      try {
        console.log('🔍 Tentativa 1: Com facingMode ideal');
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        console.log('✅ Tentativa 1: SUCESSO');
      } catch (err1) {
        console.log('⚠️ Tentativa 1: FALHOU');
        
        // TENTATIVA 2: Sem facingMode
        try {
          console.log('🔍 Tentativa 2: Sem facingMode');
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 }
            },
            audio: false
          });
          console.log('✅ Tentativa 2: SUCESSO');
        } catch (err2) {
          console.log('⚠️ Tentativa 2: FALHOU');
          
          // TENTATIVA 3: Sem nenhuma configuração
          try {
            console.log('🔍 Tentativa 3: Video básico');
            mediaStream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false
            });
            console.log('✅ Tentativa 3: SUCESSO');
          } catch (err3) {
            console.log('❌ Todas tentativas FALHARAM');
            throw err3;
          }
        }
      }

      if (!mediaStream) {
        throw new Error('Não foi possível acessar a câmera');
      }

      console.log('📹 MediaStream obtido:', {
        active: mediaStream.active,
        tracks: mediaStream.getTracks().length
      });

      setStream(mediaStream);
      setIsCameraOpen(true);
      setCurrentFacingMode(facingMode);

      // Configurar vídeo
      if (videoRef.current) {
        console.log('🎥 Configurando elemento de vídeo');
        const video = videoRef.current;
        
        video.srcObject = mediaStream;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;
        
        // ESTRATÉGIA 1: onloadedmetadata
        video.onloadedmetadata = () => {
          console.log('📋 onloadedmetadata disparado');
          console.log('  readyState:', video.readyState);
          console.log('  videoWidth:', video.videoWidth);
          console.log('  videoHeight:', video.videoHeight);
          
          video.play()
            .then(() => {
              console.log('▶️ video.play() sucesso');
              
              // Aguardar um pouco para estabilizar
              setTimeout(() => {
                if (!isVideoReady) {
                  console.log('✅ Marcando vídeo como READY (via onloadedmetadata)');
                  setIsVideoReady(true);
                }
              }, 300);
            })
            .catch((err) => {
              console.error('❌ video.play() erro:', err);
            });
        };

        // ESTRATÉGIA 2: oncanplay
        video.oncanplay = () => {
          console.log('📋 oncanplay disparado');
          if (!isVideoReady) {
            console.log('✅ Marcando vídeo como READY (via oncanplay)');
            setIsVideoReady(true);
          }
        };

        // ESTRATÉGIA 3: onloadeddata
        video.onloadeddata = () => {
          console.log('📋 onloadeddata disparado');
          if (!isVideoReady) {
            console.log('✅ Marcando vídeo como READY (via onloadeddata)');
            setIsVideoReady(true);
          }
        };

        // ESTRATÉGIA 4: Polling
        console.log('⏱️ Iniciando polling do readyState');
        const checkInterval = setInterval(() => {
          if (video.readyState >= 2) {
            console.log('✅ Marcando vídeo como READY (via polling)');
            setIsVideoReady(true);
            clearInterval(checkInterval);
          }
        }, 100);

        // Limpar polling após 5 segundos
        setTimeout(() => clearInterval(checkInterval), 5000);

        // Forçar play imediatamente
        console.log('⚡ Forçando play imediato');
        video.play().catch((err) => {
          console.log('⚠️ Play imediato falhou (normal):', err.message);
        });
      }

    } catch (err: any) {
      console.error('❌ ERRO FATAL ao acessar câmera:', err);
      console.error('  name:', err.name);
      console.error('  message:', err.message);
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Acesso à câmera negado. Clique em "Permitir" quando o navegador solicitar.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('Nenhuma câmera encontrada. Verifique se seu dispositivo tem câmera.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('Câmera em uso por outro app. Feche outros aplicativos e tente novamente.');
      } else {
        setError('Erro: ' + err.message + ' - Tente usar "Enviar da Galeria"');
      }
    }
  };

  // Trocar câmera
  const switchCamera = () => {
    const newMode = currentFacingMode === 'user' ? 'environment' : 'user';
    console.log('🔄 Trocando de', currentFacingMode, 'para', newMode);
    openCamera(newMode);
  };

  // Fechar câmera
  const closeCamera = () => {
    console.log('🚪 Fechando câmera');
    
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        console.log('🛑 Track parado:', track.kind);
      });
      setStream(null);
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    if (readyTimeoutRef.current) {
      clearTimeout(readyTimeoutRef.current);
    }
    
    setIsCameraOpen(false);
    setCapturedImage(null);
    setIsVideoReady(false);
    setForceReady(false);
    setError('');
  };

  // Capturar foto
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    console.log('═══════════════════════════════');
    console.log('📸 CAPTURANDO FOTO');
    console.log('═══════════════════════════════');
    
    if (!video || !canvas) {
      console.error('❌ Video ou Canvas ausente');
      setError('Erro interno. Tente novamente.');
      return;
    }

    console.log('📊 Estado atual:');
    console.log('  readyState:', video.readyState);
    console.log('  videoWidth:', video.videoWidth);
    console.log('  videoHeight:', video.videoHeight);
    console.log('  paused:', video.paused);
    console.log('  currentTime:', video.currentTime);

    let width = video.videoWidth;
    let height = video.videoHeight;

    // Se dimensões ainda são 0, usar fallback
    if (width === 0 || height === 0) {
      console.log('⚠️ Dimensões zeradas, usando fallback 1280x720');
      width = 1280;
      height = 720;
    }

    try {
      canvas.width = width;
      canvas.height = height;
      
      const context = canvas.getContext('2d', { 
        alpha: false,
        willReadFrequently: false 
      });
      
      if (!context) {
        throw new Error('Não foi possível obter contexto 2D');
      }

      // Limpar
      context.fillStyle = '#000000';
      context.fillRect(0, 0, canvas.width, canvas.height);
      
      // Desenhar
      context.drawImage(video, 0, 0, width, height);
      
      // Converter
      const imageData = canvas.toDataURL('image/jpeg', 0.92);
      
      if (!imageData || imageData === 'data:,' || imageData.length < 100) {
        throw new Error('Imagem inválida gerada');
      }
      
      console.log('✅ FOTO CAPTURADA COM SUCESSO!');
      console.log('📊 Tamanho:', (imageData.length / 1024).toFixed(2), 'KB');
      
      setCapturedImage(imageData);
      
    } catch (err: any) {
      console.error('❌ Erro na captura:', err);
      setError('Erro ao capturar: ' + err.message);
    }
  };

  // Confirmar foto
  const confirmPhoto = () => {
    if (capturedImage) {
      console.log('✅ Foto confirmada');
      onPhotoCapture(capturedImage);
      closeCamera();
    }
  };

  // Tirar nova
  const retakePhoto = () => {
    console.log('🔄 Tirar nova foto');
    setCapturedImage(null);
    setError('');
  };

  // Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    console.log('📁 Upload:', file.name, file.type, (file.size / 1024).toFixed(2), 'KB');
    
    if (!file.type.startsWith('image/')) {
      setError('Selecione uma imagem (JPG, PNG, etc)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Imagem muito grande (máx 10MB)');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      console.log('✅ Arquivo carregado');
      onPhotoCapture(reader.result as string);
    };
    reader.onerror = () => {
      console.error('❌ Erro ao ler arquivo');
      setError('Erro ao ler arquivo');
    };
    reader.readAsDataURL(file);
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (readyTimeoutRef.current) {
        clearTimeout(readyTimeoutRef.current);
      }
    };
  }, [stream]);

  // Foto salva
  if (photo && !isCameraOpen) {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
        
        <div className="relative rounded-2xl overflow-hidden shadow-lg border-2 border-green-500">
          <img src={photo} alt="Foto" className="w-full" />
          <div className="absolute top-4 right-4">
            <button
              onClick={() => onPhotoCapture(null as any)}
              className="p-3 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90 shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute bottom-4 left-4 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
            ✓ Foto salva
          </div>
        </div>
      </div>
    );
  }

  // Câmera aberta
  if (isCameraOpen) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className="text-muted-foreground text-sm">{description}</p>
          </div>
          <button onClick={closeCamera} className="p-2 hover:bg-destructive/10 rounded-lg">
            <X className="w-6 h-6 text-destructive" />
          </button>
        </div>

        <div className="relative rounded-2xl overflow-hidden bg-black shadow-xl" style={{ minHeight: '200px', maxHeight: '400px' }}>
          {capturedImage ? (
            <img src={capturedImage} alt="Preview" className="w-full" />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full"
                style={{ maxHeight: '400px', height: 'auto', width: '100%', objectFit: 'cover', backgroundColor: '#000' }}
              />
              {!isVideoReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                  <div className="text-white text-center p-6">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-4"></div>
                    <p className="font-semibold text-lg mb-2">Iniciando câmera...</p>
                    <p className="text-sm text-white/70">Aguarde alguns segundos</p>
                    {forceReady && (
                      <p className="text-xs text-yellow-300 mt-2">⚠️ Timeout atingido - tentando forçar...</p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="space-y-3">
          {capturedImage ? (
            <div className="flex gap-3">
              <button
                onClick={retakePhoto}
                className="flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium"
                style={{
                  backgroundColor: '#f4f4f5',
                  color: '#18181b',
                  border: '2px solid #e4e4e7'
                }}
              >
                <RotateCcw className="w-5 h-5" style={{ color: '#18181b' }} />
                <span style={{ color: '#18181b', fontWeight: '500' }}>Tirar Novamente</span>
              </button>
              <button
                onClick={confirmPhoto}
                className="flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium shadow-lg"
                style={{
                  backgroundColor: '#16a34a',
                  color: '#ffffff',
                  border: 'none'
                }}
              >
                <Check className="w-5 h-5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff', fontWeight: '600' }}>Confirmar</span>
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={capturePhoto}
                disabled={!isVideoReady}
                className="w-full py-4 px-6 rounded-lg flex items-center justify-center gap-2 font-medium shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: isVideoReady ? '#3b82f6' : '#93c5fd',
                  color: '#ffffff',
                  border: 'none'
                }}
              >
                <Camera className="w-6 h-6" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff', fontWeight: '600' }}>
                  {isVideoReady ? 'Capturar Foto' : 'Aguarde...'}
                </span>
              </button>
              
              <button
                onClick={switchCamera}
                disabled={!isVideoReady}
                className="w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium disabled:opacity-50"
                style={{
                  backgroundColor: '#f4f4f5',
                  color: '#18181b',
                  border: '2px solid #e4e4e7'
                }}
              >
                <RefreshCw className="w-5 h-5" style={{ color: '#18181b' }} />
                <span style={{ color: '#18181b', fontWeight: '500' }}>
                  Trocar Câmera ({currentFacingMode === 'user' ? 'Frontal' : 'Traseira'})
                </span>
              </button>
            </>
          )}
        </div>

        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Debug info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
            Stream: {stream ? '✓' : '✗'} | 
            Ready: {isVideoReady ? '✓' : '✗'} | 
            Force: {forceReady ? '✓' : '✗'}
          </div>
        )}
      </div>
    );
  }

  // Tela inicial
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
      
      <div className="border-2 border-dashed border-border rounded-2xl p-4 sm:p-8 md:p-12 text-center bg-gradient-to-br from-slate-50 to-blue-50">
        <Camera className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 text-primary" />
        <p className="mb-4 sm:mb-6 text-muted-foreground text-base sm:text-lg px-2">
          Escolha como adicionar a foto
        </p>
        
        <div className="flex flex-col gap-3 w-full max-w-md mx-auto px-2">
          <button
            onClick={() => openCamera(currentFacingMode)}
            className="w-full py-3 px-4 sm:py-4 sm:px-6 rounded-lg flex items-center justify-center gap-2 sm:gap-3 font-medium shadow-lg text-sm sm:text-base"
            style={{
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              border: 'none'
            }}
          >
            <Camera className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#ffffff' }} />
            <span style={{ color: '#ffffff', fontWeight: '600' }}>Abrir Câmera</span>
          </button>

          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 border-t border-border"></div>
            <span className="text-xs sm:text-sm text-muted-foreground">ou</span>
            <div className="flex-1 border-t border-border"></div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 px-4 sm:py-4 sm:px-6 rounded-lg flex items-center justify-center gap-2 sm:gap-3 font-medium border-2 text-sm sm:text-base"
            style={{
              backgroundColor: '#f4f4f5',
              color: '#18181b',
              border: '2px solid #e4e4e7'
            }}
          >
            <Upload className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#18181b' }} />
            <span style={{ color: '#18181b', fontWeight: '500' }}>Enviar da Galeria</span>
          </button>
        </div>

        {error && (
          <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm font-medium mb-2">{error}</p>
            <p className="text-muted-foreground text-xs">
              Use "Enviar da Galeria" ou verifique as permissões
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
