import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials, Paragraph, Autoformat, TextTransformation, PasteFromOffice, SelectAll, Undo,
  Heading,
  Bold, Italic, Underline, Strikethrough, Subscript, Superscript, Code, RemoveFormat,
  Font, Highlight,
  Alignment, List, TodoList, Indent, IndentBlock,
  BlockQuote, CodeBlock, HorizontalLine,
  Link, AutoLink,
  Image, ImageToolbar, ImageCaption, ImageStyle, ImageResize, ImageInsert, ImageUpload, Base64UploadAdapter,
  Table, TableToolbar, TableProperties, TableCellProperties, TableColumnResize,
  MediaEmbed, SpecialCharacters, SpecialCharactersEssentials,
  FindAndReplace, SourceEditing, GeneralHtmlSupport, WordCount, ShowBlocks,
} from "ckeditor5";
import viTranslations from "ckeditor5/translations/vi.js";

import "ckeditor5/ckeditor5.css";
// import "./editor.css";

interface EditorProps {
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  placeholder?: string;
}

export default function Editor({ value, onChange, placeholder }: EditorProps) {
  return (
    <div className="rte-wrapper">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        onChange={(_, editor) => onChange(editor.getData())}
        onBlur={() => onBlur?.()}
        config={{
          licenseKey: "GPL",
          language: "vi",
          translations: [viTranslations],
          placeholder: placeholder ?? "Nhập nội dung...",
          plugins: [
            Essentials, 
            Paragraph, 
            Autoformat, 
            TextTransformation, 
            PasteFromOffice, 
            SelectAll, 
            Undo,
            Heading,
            Bold, 
            Italic, 
            Underline, 
            Strikethrough, 
            Subscript, 
            Superscript, 
            RemoveFormat,
            Font, 
            Highlight,
            Alignment, 
            List, 
            TodoList, 
            Indent, 
            IndentBlock,
            BlockQuote, 
            HorizontalLine,
            Link, 
            AutoLink,
            Image, 
            ImageToolbar, 
            ImageCaption, 
            ImageStyle, 
            ImageResize, 
            ImageInsert, 
            ImageUpload, 
            Base64UploadAdapter,
            Table, 
            TableToolbar, 
            TableProperties, 
            TableCellProperties, 
            TableColumnResize,
            MediaEmbed, 
            SpecialCharacters, 
            SpecialCharactersEssentials,
            FindAndReplace, 
            SourceEditing, 
            GeneralHtmlSupport, 
            WordCount, 
            ShowBlocks
          ],
          toolbar: {
            items: [
              "undo", "redo", "|",
              "heading", "|",
              "fontFamily", "fontSize", "fontColor", "fontBackgroundColor", "|",
              "bold", "italic", "underline", "strikethrough", "highlight", "removeFormat", "|",
              "alignment", "|",
              "bulletedList", "numberedList", "todoList", "outdent", "indent", "|",
              "link", "insertImage", "insertTable", "mediaEmbed", "blockQuote", "|",
              "findAndReplace", "showBlocks",
            ],
            shouldNotGroupWhenFull: true, // toolbar tự xuống dòng, không bị gom vào dấu "⋮"
          },
          heading: {
            options: [
              { model: "paragraph", title: "Đoạn văn", class: "ck-heading_paragraph" },
              { model: "heading1", view: "h1", title: "Tiêu đề 1", class: "ck-heading_heading1" },
              { model: "heading2", view: "h2", title: "Tiêu đề 2", class: "ck-heading_heading2" },
              { model: "heading3", view: "h3", title: "Tiêu đề 3", class: "ck-heading_heading3" },
            ],
          },
          fontSize: { options: [12, 14, "default", 18, 20, 24, 32] },
          image: {
            toolbar: [
              "imageStyle:inline", "imageStyle:block", "imageStyle:side", "|",
              "toggleImageCaption", "imageTextAlternative", "|", "resizeImage",
            ],
          },
          table: {
            contentToolbar: [
              "tableColumn", "tableRow", "mergeTableCells", "|",
              "tableProperties", "tableCellProperties",
            ],
          },
          link: { addTargetToExternalLinks: true, defaultProtocol: "https://" },
          htmlSupport: {
            allow: [{ name: /.*/, attributes: true, classes: true, styles: true }],
          },
        }}
      />
    </div>
  );
}