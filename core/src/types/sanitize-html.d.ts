declare module 'sanitize-html' {
  interface TransformTag {
    tagName?: string;
    attribs?: Record<string, string>;
  }
  interface IOptions {
    allowedTags?: string[];
    allowedAttributes?: Record<string, string[]>;
    allowedSchemes?: string[];
    transformTags?: Record<string, (tagName: string, attribs: Record<string, string>) => TransformTag>;
  }
  function sanitizeHtml(html: string, options?: IOptions): string;
  namespace sanitizeHtml {
    function simpleTransform(tagName: string, attribs?: Record<string, string>, merge?: boolean): (tagName: string, attrs: Record<string, string>) => TransformTag;
  }
  export = sanitizeHtml;
}
