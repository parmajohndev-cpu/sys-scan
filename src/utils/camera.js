/**
 * SYS.SCAN — Camera Capture Module
 *
 * Captures a frame from the device camera, compresses to max 1024x1024,
 * and returns a base64-encoded JPEG string suitable for Gemini API ingestion.
 *
 * Dependencies: expo-camera, expo-image-manipulator, expo-file-system, expo-permissions
 */

import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { GEMINI_CONFIG, LOADING_LABEL } from '../config/api.config';

// ─── Permissions ───────────────────────────────────────────────────

/**
 * Request camera permissions. Returns true if granted.
 */
export async function requestCameraPermission() {
  const { status, canAskAgain } = await useCameraPermissions();

  if (!status) {
    return false;
  }

  if (status.granted) {
    return true;
  }

  const { granted } = await CameraView.requestCameraPermissionsAsync();
  return granted;
}

// ─── Camera Capture ────────────────────────────────────────────────

/**
 * Capture a frame from the given CameraView ref, compress to 1024x1024,
 * and return a base64 JPEG string (no data URI prefix).
 *
 * @param {object} cameraRef - React ref to <CameraView>
 * @param {object} options - Optional compression overrides
 * @param {number} options.maxDimension - Max width/height (default: 1024)
 * @param {number} options.quality - JPEG quality 0-1 (default: 0.8)
 * @returns {Promise<{base64: string, uri: string, width: number, height: number}>}
 */
export async function captureFrame(cameraRef, options = {}) {
  const maxDimension = options.maxDimension ?? GEMINI_CONFIG.MAX_IMAGE_DIMENSION;
  const quality = options.quality ?? 0.8;

  if (!cameraRef) {
    throw new Error('Camera ref is null — mount CameraView first');
  }

  // 1. Capture snapshot
  const snapshot = await cameraRef.takePictureAsync({
    base64: true,
    quality: quality,
    skipProcessing: false, // we need the uri for manipulation
  });

  if (!snapshot || !snapshot.uri) {
    throw new Error('Camera capture returned no uri — check camera permissions');
  }

  // 2. Compress / resize to max dimension
  const manipResult = await ImageManipulator.manipulateAsync(
    snapshot.uri,
    [
      {
        resize: {
          width: maxDimension,
          height: maxDimension,
        },
      },
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
      },
    ],
    {
      compress: quality,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    }
  );

  // 3. Verify base64 availability
  if (!manipResult.base64) {
    throw new Error('Image manipulation failed to produce base64 output');
  }

  return {
    base64: manipResult.base64,
    uri: manipResult.uri,
    width: manipResult.width,
    height: manipResult.height,
  };
}

// ─── Convenience: Capture + Compress ───────────────────────────────

/**
 * Full pipeline: capture frame → compress → return base64 only.
 * This is the method used by the AI vision module.
 *
 * @param {object} cameraRef - CameraView ref
 * @returns {Promise<string>} Base64-encoded JPEG string
 */
export async function captureCompressedFrame(cameraRef) {
  const frame = await captureFrame(cameraRef);
  return frame.base64;
}

// ─── Error Handling ────────────────────────────────────────────────

/**
 * Categorize camera-related errors for user-friendly messages.
 */
export function categorizeCameraError(error) {
  const msg = (error?.message || String(error)).toLowerCase();

  if (msg.includes('permission')) {
    return {
      code: 'PERMISSION_DENIED',
      message: 'Camera access denied. Enable in Settings → Privacy → Camera.',
      recoverable: true,
    };
  }

  if (msg.includes('not available') || msg.includes('no camera')) {
    return {
      code: 'HARDWARE_UNAVAILABLE',
      message: 'No camera found on this device.',
      recoverable: false,
    };
  }

  if (msg.includes('capture') || msg.includes('picture')) {
    return {
      code: 'CAPTURE_FAILED',
      message: 'Camera capture failed. Try restarting the app.',
      recoverable: true,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: `Camera error: ${error?.message || 'Unknown'}`,
    recoverable: true,
  };
}
