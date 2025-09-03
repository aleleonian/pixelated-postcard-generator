// Type definitions as JSDoc comments for documentation

/**
 * @typedef {Object} UploadedImage
 * @property {string} base64
 * @property {string} mimeType
 * @property {string} previewUrl
 * @property {string} fileName
 */

/**
 * @typedef {Object} EditedImageResult
 * @property {string} image - base64 data URL
 * @property {string} text
 * @property {string} [fileName] - original file name
 */

/**
 * @typedef {Object} BatchEditRequest
 * @property {string} prompt
 * @property {UploadedImage[]} images
 */

/**
 * @typedef {Object} BatchEditResponse
 * @property {EditedImageResult[]} results
 * @property {string} [error]
 */