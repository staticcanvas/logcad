# <img alt="" src="https://raw.githubusercontent.com/staticcanvas/general-resources/main/logos/logcad/dist/png/logcad-128x128.png" width="64" > ${PROJECT_NAME} ${PROJECT_VERSION} Release

${RELEASE_NOTES}

## Package overview

${PACKAGE_README}

## **Package Links**

### ▪️ NPM Registry
* https://www.npmjs.com/package/${PACKAGE_NAME}/v/${PROJECT_VERSION}

### ▪️ JSR (JavaScript Registry)
* https://jsr.io/${PACKAGE_NAME}/${PROJECT_VERSION}

### ▪️ Unpkg CDN
* ***ESM***: `https://unpkg.com/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.esm.js`
* ***UMD***: `https://unpkg.com/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.js`
- ***ESM Minified***: `https://unpkg.com/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.esm.min.js`
- ***UMD Minified***: `https://unpkg.com/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.min.js`

### ▪️ jsDelivr CDN
- ***ESM***: `https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.esm.js`
- ***UMD***: `https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.js`
- ***ESM Minified***: `https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.esm.min.js`
- ***UMD Minified***: `https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.min.js`

## Usage

### UMD (Browser)
UMD will auto-load `${PROJECT_NAME}` into the global scope `window.*`

```html
<script src="https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.js"></script>
```

### ESM (Module)
ESM can be imported into your JavaScript/TypeScript projects as follows:

```javascript
import * as logcad from 'https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${PROJECT_VERSION}/dist/logcad.esm.js';
```
