import { Injectable, BadRequestException } from '@nestjs/common';
import * as mammoth from 'mammoth';
import { marked } from 'marked';

@Injectable()
export class FileConverterService {
  /**
   * Convert uploaded file to TipTap JSON format
   */
  async convertToTipTapJSON(
    buffer: Buffer,
    filename: string,
  ): Promise<any> {
    const extension = this.getFileExtension(filename);

    switch (extension) {
      case '.txt':
        return this.convertTextToTipTap(buffer.toString('utf-8'));
      case '.md':
        return this.convertMarkdownToTipTap(buffer.toString('utf-8'));
      case '.docx':
        return this.convertDocxToTipTap(buffer);
      default:
        throw new BadRequestException(
          `Unsupported file type: ${extension}. Only .txt, .md, and .docx files are supported.`,
        );
    }
  }

  /**
   * Validate file before processing
   */
  validateFile(file: any): void {
    // Check if file exists
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Check if file is empty
    if (file.size === 0) {
      throw new BadRequestException('File is empty');
    }

    // Check file size (5 MB limit)
    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB in bytes
    if (file.size > MAX_SIZE) {
      throw new BadRequestException(
        `File size exceeds the maximum limit of 5 MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)} MB.`,
      );
    }

    // Validate file extension
    const extension = this.getFileExtension(file.originalname);
    const supportedExtensions = ['.txt', '.md', '.docx'];
    if (!supportedExtensions.includes(extension)) {
      throw new BadRequestException(
        `Unsupported file type: ${extension}. Only .txt, .md, and .docx files are supported.`,
      );
    }

    // Additional MIME type validation for security
    const mimeType = file.mimetype;
    const validMimeTypes = [
      'text/plain',
      'text/markdown',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/octet-stream', // Some systems send this for .md files
    ];

    if (!validMimeTypes.includes(mimeType)) {
      // Don't reject solely on MIME type, but warn
      console.warn(
        `Unexpected MIME type: ${mimeType} for file: ${file.originalname}`,
      );
    }
  }

  /**
   * Sanitize filename to use as document title
   */
  sanitizeFilename(filename: string): string {
    // Remove extension
    const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');

    // Remove any path separators
    const sanitized = nameWithoutExt.replace(/[/\\]/g, '');

    // Trim and ensure it's not empty
    const trimmed = sanitized.trim();
    return trimmed || 'Untitled Document';
  }

  /**
   * Get file extension in lowercase
   */
  private getFileExtension(filename: string): string {
    const match = filename.match(/\.[^/.]+$/);
    return match ? match[0].toLowerCase() : '';
  }

  /**
   * Convert plain text to TipTap JSON
   */
  private convertTextToTipTap(text: string): any {
    const lines = text.split('\n');
    const content = [];

    for (const line of lines) {
      const trimmedLine = line.trimEnd();

      if (trimmedLine.length === 0) {
        // Empty line - create empty paragraph
        content.push({
          type: 'paragraph',
          content: [],
        });
      } else {
        // Line with text
        content.push({
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: trimmedLine,
            },
          ],
        });
      }
    }

    // If no content, add empty paragraph
    if (content.length === 0) {
      content.push({
        type: 'paragraph',
        content: [],
      });
    }

    return {
      type: 'doc',
      content,
    };
  }

  /**
   * Convert Markdown to TipTap JSON
   */
  private async convertMarkdownToTipTap(markdown: string): Promise<any> {
    // Parse markdown to HTML
    const html = await marked.parse(markdown);

    // Convert HTML to TipTap JSON
    return this.htmlToTipTap(html);
  }

  /**
   * Convert DOCX to TipTap JSON
   */
  private async convertDocxToTipTap(buffer: Buffer): Promise<any> {
    try {
      // Extract HTML from DOCX
      const result = await mammoth.convertToHtml({ buffer });
      const html = result.value;

      // Convert HTML to TipTap JSON
      return this.htmlToTipTap(html);
    } catch (error) {
      console.error('Error converting DOCX:', error);
      throw new BadRequestException(
        'Failed to process DOCX file. The file may be corrupted or in an unsupported format.',
      );
    }
  }

  /**
   * Convert HTML to TipTap JSON format
   * This is a simplified converter that handles the basics supported by our editor
   */
  private htmlToTipTap(html: string): any {
    const content = [];

    // Remove extra whitespace and normalize
    html = html.trim();

    // Parse HTML string into a simple structure
    const elements = this.parseHtmlToElements(html);

    for (const element of elements) {
      const node = this.elementToTipTapNode(element);
      if (node) {
        content.push(node);
      }
    }

    // If no content, add empty paragraph
    if (content.length === 0) {
      content.push({
        type: 'paragraph',
        content: [],
      });
    }

    return {
      type: 'doc',
      content,
    };
  }

  /**
   * Parse HTML string into elements
   */
  private parseHtmlToElements(html: string): any[] {
    const elements = [];
    
    // Simple regex-based HTML parser
    // Match opening tags, content, and closing tags
    const tagRegex = /<(\w+)([^>]*)>(.*?)<\/\1>|<(\w+)([^>]*)\/>/gs;
    let lastIndex = 0;
    let match;

    while ((match = tagRegex.exec(html)) !== null) {
      // Check for text before this tag
      if (match.index > lastIndex) {
        const textBefore = html.substring(lastIndex, match.index).trim();
        if (textBefore) {
          elements.push({
            tag: 'p',
            content: textBefore,
          });
        }
      }

      const tag = match[1] || match[4];
      const content = match[3] || '';

      elements.push({
        tag: tag.toLowerCase(),
        content,
      });

      lastIndex = match.index + match[0].length;
    }

    // Check for remaining text
    if (lastIndex < html.length) {
      const remaining = html.substring(lastIndex).trim();
      if (remaining) {
        elements.push({
          tag: 'p',
          content: remaining,
        });
      }
    }

    return elements;
  }

  /**
   * Convert HTML element to TipTap node
   */
  private elementToTipTapNode(element: any): any {
    const tag = element.tag;
    const content = element.content;

    switch (tag) {
      case 'h1':
        const h1Content = this.parseInlineContent(content);
        return h1Content.length > 0 ? {
          type: 'heading',
          attrs: { level: 1 },
          content: h1Content,
        } : null;
      case 'h2':
        const h2Content = this.parseInlineContent(content);
        return h2Content.length > 0 ? {
          type: 'heading',
          attrs: { level: 2 },
          content: h2Content,
        } : null;
      case 'h3':
        const h3Content = this.parseInlineContent(content);
        return h3Content.length > 0 ? {
          type: 'heading',
          attrs: { level: 3 },
          content: h3Content,
        } : null;
      case 'p':
        const pContent = this.parseInlineContent(content);
        return pContent.length > 0 ? {
          type: 'paragraph',
          content: pContent,
        } : {
          type: 'paragraph',
          content: [],
        };
      case 'ul':
        return this.parseList(content, 'bulletList');
      case 'ol':
        return this.parseList(content, 'orderedList');
      default:
        // For unknown tags, treat as paragraph
        if (content && content.trim()) {
          const unknownContent = this.parseInlineContent(content);
          return unknownContent.length > 0 ? {
            type: 'paragraph',
            content: unknownContent,
          } : null;
        }
        return null;
    }
  }

  /**
   * Parse inline content (bold, italic, underline, text)
   */
  private parseInlineContent(html: string): any[] {
    if (!html || !html.trim()) {
      return [];
    }

    const content = [];
    let remaining = html;

    // Simple inline parsing
    const inlineRegex = /<(strong|b|em|i|u)>(.*?)<\/\1>/g;
    let lastIndex = 0;
    let match;

    while ((match = inlineRegex.exec(html)) !== null) {
      // Add text before the tag
      if (match.index > lastIndex) {
        const textBefore = html.substring(lastIndex, match.index);
        const cleanText = this.stripHtml(textBefore);
        if (cleanText) { // Only add if not empty
          content.push({
            type: 'text',
            text: cleanText,
          });
        }
      }

      const tag = match[1];
      const text = this.stripHtml(match[2]);

      if (text) {
        const marks = [];
        if (tag === 'strong' || tag === 'b') {
          marks.push({ type: 'bold' });
        }
        if (tag === 'em' || tag === 'i') {
          marks.push({ type: 'italic' });
        }
        if (tag === 'u') {
          marks.push({ type: 'underline' });
        }

        content.push({
          type: 'text',
          text,
          marks: marks.length > 0 ? marks : undefined,
        });
      }

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < html.length) {
      const remaining = html.substring(lastIndex);
      const text = this.stripHtml(remaining);
      if (text) { // Only add if not empty
        content.push({
          type: 'text',
          text,
        });
      }
    }

    // Filter out any empty text nodes that might have slipped through
    return content.filter(node => {
      if (node.type === 'text') {
        return node.text && node.text.trim().length > 0;
      }
      return true;
    });
  }

  /**
   * Parse list (ul or ol)
   */
  private parseList(html: string, listType: string): any {
    const items = [];
    const liRegex = /<li>(.*?)<\/li>/g;
    let match;

    while ((match = liRegex.exec(html)) !== null) {
      const content = match[1];
      const inlineContent = this.parseInlineContent(content);
      
      // Only add list item if it has content
      if (inlineContent.length > 0) {
        items.push({
          type: 'listItem',
          content: [
            {
              type: 'paragraph',
              content: inlineContent,
            },
          ],
        });
      }
    }

    if (items.length === 0) {
      return null;
    }

    return {
      type: listType,
      content: items,
    };
  }

  /**
   * Strip HTML tags from text
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .trim();
  }
}
