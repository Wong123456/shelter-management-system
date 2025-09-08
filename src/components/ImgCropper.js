import { useState, useCallback } from "react";
import { Button } from "react-bootstrap";
import Cropper from "react-easy-crop";

function getCroppedImg(imageSrc, croppedAreaPixels) {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(
        image,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        croppedAreaPixels.width,
        croppedAreaPixels.height
      );
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        resolve(blob);
      }, 'image/jpeg');
    };
    image.onerror = (err) => reject(err);
  });
}

export function ImgCropper({img, setCropping, onCropDone, originalFileName, cropShape = 'round'}) {
  const [crop, setCrop] = useState({x: 0, y: 0});
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }

  const onMediaLoaded = (mediaSize) => {
    const cropWidth = 600; // or your cropper width
    const cropHeight = 500; // or your cropper height
    const cropDiameter = Math.min(cropWidth, cropHeight);
    let minZoomCalculated;
    if (cropShape === 'rect') {
      minZoomCalculated = 1;
    } else {
      minZoomCalculated = Math.max(
        cropDiameter / mediaSize.naturalWidth,
        cropDiameter / mediaSize.naturalHeight
      );
    }
    setMinZoom(minZoomCalculated);
    setZoom(minZoomCalculated);
  };

  const handleDone = useCallback(async () => {
    if (!croppedAreaPixels) return;
    // img is an object URL
    const croppedBlob = await getCroppedImg(img, croppedAreaPixels);
    const fileName = originalFileName || 'cropped-image.jpg';
    const croppedFile = new File([croppedBlob], fileName, { type: croppedBlob.type });
    const croppedUrl = URL.createObjectURL(croppedFile);
    if (onCropDone) onCropDone(croppedFile, croppedUrl);
  }, [croppedAreaPixels, img, onCropDone, originalFileName]);

  return (
    <div  className="mx-auto mt-5" style={{width: "600px", maxWidth: "600px"}}>
      <div className="position-relative overflow-hidden" style={{height: "500px", width: "600px", maxHeight: "600px", maxWidth: "600px"}}>
        <Cropper
          image={img}
          crop={crop}
          zoom={zoom}
          minZoom={minZoom}
          zoomSpeed={0.05}
          aspect={1}
          onMediaLoaded={onMediaLoaded}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={onCropComplete}
          cropShape={cropShape}
          showGrid={false}
          objectFit="horizontal-cover"
          containerStyle={{ width: '100%', height: '100%' }}
        />
      </div>
      <div className="d-flex justify-content-end">
        <Button onClick={handleDone} className="mt-3">Done</Button>
        <Button onClick={() => setCropping(false)} className="mt-3 ms-3">Cancel</Button>
      </div>
    </div>
  )
}