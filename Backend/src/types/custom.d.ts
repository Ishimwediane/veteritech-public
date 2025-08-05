declare module 'pdf-parse' {
  interface PDFData {
    text: string;
    numpages: number;
    info: any;
    metadata: any;
    version: string;
  }

  function pdfParse(buffer: Buffer): Promise<PDFData>;
  export = pdfParse;
}

declare module 'mammoth' {
  interface ConversionResult {
    value: string;
    messages: any[];
  }

  interface Options {
    buffer: Buffer;
  }

  function extractRawText(options: Options): Promise<ConversionResult>;
  
  export = {
    extractRawText
  };
} 