import Tesseract from 'tesseract.js'

/**
 * Run OCR on an image file or blob.
 * Returns the raw extracted text string.
 * Accepts an optional onProgress callback(percent: 0-100).
 */
export async function runOCR(imageSource, onProgress) {
  const result = await Tesseract.recognize(imageSource, 'eng', {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        onProgress(Math.round(m.progress * 100))
      }
    },
  })
  return result.data.text
}
