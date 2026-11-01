// tesseract.js's ready-made browser build, as an ES module (lib/ocr.ts loads it): the same API as the package's own types
// describe. The package's main entry is written for Node and leans on the bundler to swap its parts for the browser; this
// build needs nothing swapped.
declare module "tesseract.js/dist/tesseract.esm.min.js" {
  import Tesseract from "tesseract.js";
  export default Tesseract;
}
