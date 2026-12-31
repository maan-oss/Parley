# pdf-extract, changed for Parley

[pdf-extract](https://github.com/jrmuizel/pdf-extract) 0.12.1 by Jeff Muizelaar, MIT. Parley reads the PDFs people send each other with it
(`native/pdf`), so it is changed to be steadier with files from anywhere:

- Colours, lines and pictures are passed over: only words are read.
- The maps from codes to letters are read by our own reader, which takes files the old one gave up on.
- `ActualText` on a marked span is what its letters say.
- Widths given for a range of letters, and those of Type 3 fonts, are read right.
- A form drawn on a page is placed by its own matrix on the page's (they all landed in the corner before), and a form that draws itself stops.

```
Copyright (c) Jeff Muizelaar

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
