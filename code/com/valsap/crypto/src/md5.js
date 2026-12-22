export class Md5 {
  constructor() {
    this._state = new Int32Array(4);
    this._buffer = new ArrayBuffer(68);
    this._buffer8 = new Uint8Array(this._buffer, 0, 68);
    this._buffer32 = new Uint32Array(this._buffer, 0, 17);
    this.start();
  }
  static hashStr(e, t = false) {
    return this.onePassHasher.start().appendStr(e).end(t);
  }
  static hashAsciiStr(e, t = false) {
    return this.onePassHasher.start().appendAsciiStr(e).end(t);
  }
  static _hex(state) {
    const hexChars = Md5.hexChars;
    const hexOut = Md5.hexOut;
    let stateItem;
    let value;
    let count;
    let count2;
    for (count2 = 0; count2 < 4; count2 += 1) {
      value = count2 * 8;
      stateItem = state[count2];
      count = 0;
      for (; count < 8; count += 2) {
        hexOut[value + 1 + count] = hexChars.charAt(stateItem & 15);
        stateItem >>>= 4;
        hexOut[value + 0 + count] = hexChars.charAt(stateItem & 15);
        stateItem >>>= 4;
      }
    }
    return hexOut.join("");
  }
  static _md5cycle(state, buffer) {
    let stateItem = state[0];
    let stateItem2 = state[1];
    let stateItem3 = state[2];
    let stateItem4 = state[3];
    stateItem += (((stateItem2 & stateItem3) | (~stateItem2 & stateItem4)) + buffer[0] - 680876936) | 0;
    stateItem = (((stateItem << 7) | (stateItem >>> 25)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem2) | (~stateItem & stateItem3)) + buffer[1] - 389564586) | 0;
    stateItem4 = (((stateItem4 << 12) | (stateItem4 >>> 20)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem) | (~stateItem4 & stateItem2)) + buffer[2] + 606105819) | 0;
    stateItem3 = (((stateItem3 << 17) | (stateItem3 >>> 15)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem4) | (~stateItem3 & stateItem)) + buffer[3] - 1044525330) | 0;
    stateItem2 = (((stateItem2 << 22) | (stateItem2 >>> 10)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem3) | (~stateItem2 & stateItem4)) + buffer[4] - 176418897) | 0;
    stateItem = (((stateItem << 7) | (stateItem >>> 25)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem2) | (~stateItem & stateItem3)) + buffer[5] + 1200080426) | 0;
    stateItem4 = (((stateItem4 << 12) | (stateItem4 >>> 20)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem) | (~stateItem4 & stateItem2)) + buffer[6] - 1473231341) | 0;
    stateItem3 = (((stateItem3 << 17) | (stateItem3 >>> 15)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem4) | (~stateItem3 & stateItem)) + buffer[7] - 45705983) | 0;
    stateItem2 = (((stateItem2 << 22) | (stateItem2 >>> 10)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem3) | (~stateItem2 & stateItem4)) + buffer[8] + 1770035416) | 0;
    stateItem = (((stateItem << 7) | (stateItem >>> 25)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem2) | (~stateItem & stateItem3)) + buffer[9] - 1958414417) | 0;
    stateItem4 = (((stateItem4 << 12) | (stateItem4 >>> 20)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem) | (~stateItem4 & stateItem2)) + buffer[10] - 42063) | 0;
    stateItem3 = (((stateItem3 << 17) | (stateItem3 >>> 15)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem4) | (~stateItem3 & stateItem)) + buffer[11] - 1990404162) | 0;
    stateItem2 = (((stateItem2 << 22) | (stateItem2 >>> 10)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem3) | (~stateItem2 & stateItem4)) + buffer[12] + 1804603682) | 0;
    stateItem = (((stateItem << 7) | (stateItem >>> 25)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem2) | (~stateItem & stateItem3)) + buffer[13] - 40341101) | 0;
    stateItem4 = (((stateItem4 << 12) | (stateItem4 >>> 20)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem) | (~stateItem4 & stateItem2)) + buffer[14] - 1502002290) | 0;
    stateItem3 = (((stateItem3 << 17) | (stateItem3 >>> 15)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem4) | (~stateItem3 & stateItem)) + buffer[15] + 1236535329) | 0;
    stateItem2 = (((stateItem2 << 22) | (stateItem2 >>> 10)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem4) | (stateItem3 & ~stateItem4)) + buffer[1] - 165796510) | 0;
    stateItem = (((stateItem << 5) | (stateItem >>> 27)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem3) | (stateItem2 & ~stateItem3)) + buffer[6] - 1069501632) | 0;
    stateItem4 = (((stateItem4 << 9) | (stateItem4 >>> 23)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem2) | (stateItem & ~stateItem2)) + buffer[11] + 643717713) | 0;
    stateItem3 = (((stateItem3 << 14) | (stateItem3 >>> 18)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem) | (stateItem4 & ~stateItem)) + buffer[0] - 373897302) | 0;
    stateItem2 = (((stateItem2 << 20) | (stateItem2 >>> 12)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem4) | (stateItem3 & ~stateItem4)) + buffer[5] - 701558691) | 0;
    stateItem = (((stateItem << 5) | (stateItem >>> 27)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem3) | (stateItem2 & ~stateItem3)) + buffer[10] + 38016083) | 0;
    stateItem4 = (((stateItem4 << 9) | (stateItem4 >>> 23)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem2) | (stateItem & ~stateItem2)) + buffer[15] - 660478335) | 0;
    stateItem3 = (((stateItem3 << 14) | (stateItem3 >>> 18)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem) | (stateItem4 & ~stateItem)) + buffer[4] - 405537848) | 0;
    stateItem2 = (((stateItem2 << 20) | (stateItem2 >>> 12)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem4) | (stateItem3 & ~stateItem4)) + buffer[9] + 568446438) | 0;
    stateItem = (((stateItem << 5) | (stateItem >>> 27)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem3) | (stateItem2 & ~stateItem3)) + buffer[14] - 1019803690) | 0;
    stateItem4 = (((stateItem4 << 9) | (stateItem4 >>> 23)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem2) | (stateItem & ~stateItem2)) + buffer[3] - 187363961) | 0;
    stateItem3 = (((stateItem3 << 14) | (stateItem3 >>> 18)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem) | (stateItem4 & ~stateItem)) + buffer[8] + 1163531501) | 0;
    stateItem2 = (((stateItem2 << 20) | (stateItem2 >>> 12)) + stateItem3) | 0;
    stateItem += (((stateItem2 & stateItem4) | (stateItem3 & ~stateItem4)) + buffer[13] - 1444681467) | 0;
    stateItem = (((stateItem << 5) | (stateItem >>> 27)) + stateItem2) | 0;
    stateItem4 += (((stateItem & stateItem3) | (stateItem2 & ~stateItem3)) + buffer[2] - 51403784) | 0;
    stateItem4 = (((stateItem4 << 9) | (stateItem4 >>> 23)) + stateItem) | 0;
    stateItem3 += (((stateItem4 & stateItem2) | (stateItem & ~stateItem2)) + buffer[7] + 1735328473) | 0;
    stateItem3 = (((stateItem3 << 14) | (stateItem3 >>> 18)) + stateItem4) | 0;
    stateItem2 += (((stateItem3 & stateItem) | (stateItem4 & ~stateItem)) + buffer[12] - 1926607734) | 0;
    stateItem2 = (((stateItem2 << 20) | (stateItem2 >>> 12)) + stateItem3) | 0;
    stateItem += ((stateItem2 ^ stateItem3 ^ stateItem4) + buffer[5] - 378558) | 0;
    stateItem = (((stateItem << 4) | (stateItem >>> 28)) + stateItem2) | 0;
    stateItem4 += ((stateItem ^ stateItem2 ^ stateItem3) + buffer[8] - 2022574463) | 0;
    stateItem4 = (((stateItem4 << 11) | (stateItem4 >>> 21)) + stateItem) | 0;
    stateItem3 += ((stateItem4 ^ stateItem ^ stateItem2) + buffer[11] + 1839030562) | 0;
    stateItem3 = (((stateItem3 << 16) | (stateItem3 >>> 16)) + stateItem4) | 0;
    stateItem2 += ((stateItem3 ^ stateItem4 ^ stateItem) + buffer[14] - 35309556) | 0;
    stateItem2 = (((stateItem2 << 23) | (stateItem2 >>> 9)) + stateItem3) | 0;
    stateItem += ((stateItem2 ^ stateItem3 ^ stateItem4) + buffer[1] - 1530992060) | 0;
    stateItem = (((stateItem << 4) | (stateItem >>> 28)) + stateItem2) | 0;
    stateItem4 += ((stateItem ^ stateItem2 ^ stateItem3) + buffer[4] + 1272893353) | 0;
    stateItem4 = (((stateItem4 << 11) | (stateItem4 >>> 21)) + stateItem) | 0;
    stateItem3 += ((stateItem4 ^ stateItem ^ stateItem2) + buffer[7] - 155497632) | 0;
    stateItem3 = (((stateItem3 << 16) | (stateItem3 >>> 16)) + stateItem4) | 0;
    stateItem2 += ((stateItem3 ^ stateItem4 ^ stateItem) + buffer[10] - 1094730640) | 0;
    stateItem2 = (((stateItem2 << 23) | (stateItem2 >>> 9)) + stateItem3) | 0;
    stateItem += ((stateItem2 ^ stateItem3 ^ stateItem4) + buffer[13] + 681279174) | 0;
    stateItem = (((stateItem << 4) | (stateItem >>> 28)) + stateItem2) | 0;
    stateItem4 += ((stateItem ^ stateItem2 ^ stateItem3) + buffer[0] - 358537222) | 0;
    stateItem4 = (((stateItem4 << 11) | (stateItem4 >>> 21)) + stateItem) | 0;
    stateItem3 += ((stateItem4 ^ stateItem ^ stateItem2) + buffer[3] - 722521979) | 0;
    stateItem3 = (((stateItem3 << 16) | (stateItem3 >>> 16)) + stateItem4) | 0;
    stateItem2 += ((stateItem3 ^ stateItem4 ^ stateItem) + buffer[6] + 76029189) | 0;
    stateItem2 = (((stateItem2 << 23) | (stateItem2 >>> 9)) + stateItem3) | 0;
    stateItem += ((stateItem2 ^ stateItem3 ^ stateItem4) + buffer[9] - 640364487) | 0;
    stateItem = (((stateItem << 4) | (stateItem >>> 28)) + stateItem2) | 0;
    stateItem4 += ((stateItem ^ stateItem2 ^ stateItem3) + buffer[12] - 421815835) | 0;
    stateItem4 = (((stateItem4 << 11) | (stateItem4 >>> 21)) + stateItem) | 0;
    stateItem3 += ((stateItem4 ^ stateItem ^ stateItem2) + buffer[15] + 530742520) | 0;
    stateItem3 = (((stateItem3 << 16) | (stateItem3 >>> 16)) + stateItem4) | 0;
    stateItem2 += ((stateItem3 ^ stateItem4 ^ stateItem) + buffer[2] - 995338651) | 0;
    stateItem2 = (((stateItem2 << 23) | (stateItem2 >>> 9)) + stateItem3) | 0;
    stateItem += ((stateItem3 ^ (stateItem2 | ~stateItem4)) + buffer[0] - 198630844) | 0;
    stateItem = (((stateItem << 6) | (stateItem >>> 26)) + stateItem2) | 0;
    stateItem4 += ((stateItem2 ^ (stateItem | ~stateItem3)) + buffer[7] + 1126891415) | 0;
    stateItem4 = (((stateItem4 << 10) | (stateItem4 >>> 22)) + stateItem) | 0;
    stateItem3 += ((stateItem ^ (stateItem4 | ~stateItem2)) + buffer[14] - 1416354905) | 0;
    stateItem3 = (((stateItem3 << 15) | (stateItem3 >>> 17)) + stateItem4) | 0;
    stateItem2 += ((stateItem4 ^ (stateItem3 | ~stateItem)) + buffer[5] - 57434055) | 0;
    stateItem2 = (((stateItem2 << 21) | (stateItem2 >>> 11)) + stateItem3) | 0;
    stateItem += ((stateItem3 ^ (stateItem2 | ~stateItem4)) + buffer[12] + 1700485571) | 0;
    stateItem = (((stateItem << 6) | (stateItem >>> 26)) + stateItem2) | 0;
    stateItem4 += ((stateItem2 ^ (stateItem | ~stateItem3)) + buffer[3] - 1894986606) | 0;
    stateItem4 = (((stateItem4 << 10) | (stateItem4 >>> 22)) + stateItem) | 0;
    stateItem3 += ((stateItem ^ (stateItem4 | ~stateItem2)) + buffer[10] - 1051523) | 0;
    stateItem3 = (((stateItem3 << 15) | (stateItem3 >>> 17)) + stateItem4) | 0;
    stateItem2 += ((stateItem4 ^ (stateItem3 | ~stateItem)) + buffer[1] - 2054922799) | 0;
    stateItem2 = (((stateItem2 << 21) | (stateItem2 >>> 11)) + stateItem3) | 0;
    stateItem += ((stateItem3 ^ (stateItem2 | ~stateItem4)) + buffer[8] + 1873313359) | 0;
    stateItem = (((stateItem << 6) | (stateItem >>> 26)) + stateItem2) | 0;
    stateItem4 += ((stateItem2 ^ (stateItem | ~stateItem3)) + buffer[15] - 30611744) | 0;
    stateItem4 = (((stateItem4 << 10) | (stateItem4 >>> 22)) + stateItem) | 0;
    stateItem3 += ((stateItem ^ (stateItem4 | ~stateItem2)) + buffer[6] - 1560198380) | 0;
    stateItem3 = (((stateItem3 << 15) | (stateItem3 >>> 17)) + stateItem4) | 0;
    stateItem2 += ((stateItem4 ^ (stateItem3 | ~stateItem)) + buffer[13] + 1309151649) | 0;
    stateItem2 = (((stateItem2 << 21) | (stateItem2 >>> 11)) + stateItem3) | 0;
    stateItem += ((stateItem3 ^ (stateItem2 | ~stateItem4)) + buffer[4] - 145523070) | 0;
    stateItem = (((stateItem << 6) | (stateItem >>> 26)) + stateItem2) | 0;
    stateItem4 += ((stateItem2 ^ (stateItem | ~stateItem3)) + buffer[11] - 1120210379) | 0;
    stateItem4 = (((stateItem4 << 10) | (stateItem4 >>> 22)) + stateItem) | 0;
    stateItem3 += ((stateItem ^ (stateItem4 | ~stateItem2)) + buffer[2] + 718787259) | 0;
    stateItem3 = (((stateItem3 << 15) | (stateItem3 >>> 17)) + stateItem4) | 0;
    stateItem2 += ((stateItem4 ^ (stateItem3 | ~stateItem)) + buffer[9] - 343485551) | 0;
    stateItem2 = (((stateItem2 << 21) | (stateItem2 >>> 11)) + stateItem3) | 0;
    state[0] = (stateItem + state[0]) | 0;
    state[1] = (stateItem2 + state[1]) | 0;
    state[2] = (stateItem3 + state[2]) | 0;
    state[3] = (stateItem4 + state[3]) | 0;
  }
  start() {
    this._dataLength = 0;
    this._bufferLength = 0;
    this._state.set(Md5.stateIdentity);
    return this;
  }
  appendStr(list) {
    const buffer8 = this._buffer8;
    const buffer32 = this._buffer32;
    let a;
    let count;
    let bufferLength = this._bufferLength;
    for (count = 0; count < list.length; count += 1) {
      a = list.charCodeAt(count);
      if (a < 128) {
        buffer8[bufferLength++] = a;
      } else if (a < 2048) {
        buffer8[bufferLength++] = (a >>> 6) + 192;
        buffer8[bufferLength++] = (a & 63) | 128;
      } else if (a < 55296 || a > 56319) {
        buffer8[bufferLength++] = (a >>> 12) + 224;
        buffer8[bufferLength++] = ((a >>> 6) & 63) | 128;
        buffer8[bufferLength++] = (a & 63) | 128;
      } else {
        a = (a - 55296) * 1024 + (list.charCodeAt(++count) - 56320) + 65536;
        if (a > 1114111) {
          throw new Error("Unicode standard supports code points up to U+10FFFF");
        }
        buffer8[bufferLength++] = (a >>> 18) + 240;
        buffer8[bufferLength++] = ((a >>> 12) & 63) | 128;
        buffer8[bufferLength++] = ((a >>> 6) & 63) | 128;
        buffer8[bufferLength++] = (a & 63) | 128;
      }
      if (bufferLength >= 64) {
        this._dataLength += 64;
        Md5._md5cycle(this._state, buffer32);
        bufferLength -= 64;
        buffer32[0] = buffer32[16];
      }
    }
    this._bufferLength = bufferLength;
    return this;
  }
  appendAsciiStr(list) {
    const buffer8 = this._buffer8;
    const buffer32 = this._buffer32;
    let a;
    let bufferLength = this._bufferLength;
    let count = 0;
    while (true) {
      for (a = Math.min(list.length - count, 64 - bufferLength); a--;) {
        buffer8[bufferLength++] = list.charCodeAt(count++);
      }
      if (bufferLength < 64) {
        break;
      }
      this._dataLength += 64;
      Md5._md5cycle(this._state, buffer32);
      bufferLength = 0;
    }
    this._bufferLength = bufferLength;
    return this;
  }
  appendByteArray(list) {
    const buffer8 = this._buffer8;
    const buffer32 = this._buffer32;
    let a;
    let bufferLength = this._bufferLength;
    let count = 0;
    while (true) {
      for (a = Math.min(list.length - count, 64 - bufferLength); a--;) {
        buffer8[bufferLength++] = list[count++];
      }
      if (bufferLength < 64) {
        break;
      }
      this._dataLength += 64;
      Md5._md5cycle(this._state, buffer32);
      bufferLength = 0;
    }
    this._bufferLength = bufferLength;
    return this;
  }
  getState() {
    const e = this;
    const state = e._state;
    return {
      buffer: String.fromCharCode.apply(null, e._buffer8),
      buflen: e._bufferLength,
      length: e._dataLength,
      state: [state[0], state[1], state[2], state[3]],
    };
  }
  setState(state3) {
    const buffer = state3.buffer;
    const state = state3.state;
    const state2 = this._state;
    let count;
    this._dataLength = state3.length;
    this._bufferLength = state3.buflen;
    state2[0] = state[0];
    state2[1] = state[1];
    state2[2] = state[2];
    state2[3] = state[3];
    count = 0;
    for (; count < buffer.length; count += 1) {
      this._buffer8[count] = buffer.charCodeAt(count);
    }
  }
  end(e = false) {
    const bufferLength = this._bufferLength;
    const buffer8 = this._buffer8;
    const buffer32 = this._buffer32;
    const value = 1 + (bufferLength >> 2);
    let value2;
    this._dataLength += bufferLength;
    buffer8[bufferLength] = 128;
    buffer8[bufferLength + 1] = buffer8[bufferLength + 2] = buffer8[bufferLength + 3] = 0;
    buffer32.set(Md5.buffer32Identity.subarray(value), value);
    if (bufferLength > 55) {
      Md5._md5cycle(this._state, buffer32);
      buffer32.set(Md5.buffer32Identity);
    }
    value2 = this._dataLength * 8;
    if (value2 <= 4294967295) {
      buffer32[14] = value2;
    } else {
      const e = value2.toString(16).match(/(.*?)(.{0,8})$/);
      if (e === null) {
        return;
      }
      const intValue = parseInt(e[2], 16);
      const intValue2 = parseInt(e[1], 16) || 0;
      buffer32[14] = intValue;
      buffer32[15] = intValue2;
    }
    Md5._md5cycle(this._state, buffer32);
    if (e) {
      return this._state;
    } else {
      return Md5._hex(this._state);
    }
  }
  static stateIdentity = new Int32Array([1732584193, -271733879, -1732584194, 271733878]);
  static buffer32Identity = new Int32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  static hexChars = "0123456789abcdef";
  static hexOut = [];
  static onePassHasher = new Md5();
}
if (Md5.hashStr("hello") !== "5d41402abc4b2a76b9719d911017c592") {
  console.error("Md5 self test failed.");
}
