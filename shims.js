// Polyfills for Node.js core modules in React Native
import 'react-native-get-random-values';
import { Buffer } from '@craftzdog/react-native-buffer';
import { decode as atob, encode as btoa } from 'base-64';

// Make Buffer available globally
global.Buffer = Buffer;

// Base64 polyfills
global.btoa = btoa;
global.atob = atob;

// Add base64FromArrayBuffer polyfill
global.base64FromArrayBuffer = function (arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

// Add base64ToArrayBuffer polyfill
global.base64ToArrayBuffer = function (base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

// Polyfill TextEncoder and TextDecoder
if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = class TextEncoder {
    encode(str) {
      const utf8 = [];
      for (let i = 0; i < str.length; i++) {
        let charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6), 0x80 | (charcode & 0x3f));
        } else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(
            0xe0 | (charcode >> 12),
            0x80 | ((charcode >> 6) & 0x3f),
            0x80 | (charcode & 0x3f)
          );
        } else {
          i++;
          charcode =
            0x10000 + (((charcode & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
          utf8.push(
            0xf0 | (charcode >> 18),
            0x80 | ((charcode >> 12) & 0x3f),
            0x80 | ((charcode >> 6) & 0x3f),
            0x80 | (charcode & 0x3f)
          );
        }
      }
      return new Uint8Array(utf8);
    }
  };
}

if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = class TextDecoder {
    decode(uint8array) {
      let str = '';
      for (let i = 0; i < uint8array.length; i++) {
        str += String.fromCharCode(uint8array[i]);
      }
      return decodeURIComponent(escape(str));
    }
  };
}

// Add process polyfill if needed
if (typeof global.process === 'undefined') {
  global.process = {
    env: {},
    version: '',
    browser: false,
  };
}

// Polyfill crypto.getRandomValues if needed
if (typeof global.crypto === 'undefined') {
  global.crypto = {};
}

if (typeof global.crypto.getRandomValues === 'undefined') {
  const { getRandomBytes } = require('expo-crypto');
  global.crypto.getRandomValues = function (array) {
    const bytes = getRandomBytes(array.length);
    for (let i = 0; i < array.length; i++) {
      array[i] = bytes[i];
    }
    return array;
  };
}
