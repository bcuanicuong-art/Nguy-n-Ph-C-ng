
import React from 'react';

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

const LatexEditor: React.FC<LatexEditorProps> = ({ value, onChange, readOnly = false }) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      readOnly={readOnly}
      placeholder={
        readOnly
          ? "Bản dịch tiếng Việt sẽ xuất hiện ở đây..."
          : "Mã LaTeX được tạo của bạn sẽ xuất hiện ở đây...\n\n" +
            "Bạn có thể chỉnh sửa mã trước khi dịch."
      }
      className={`w-full h-full bg-gray-900 text-gray-300 font-mono p-4 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
        readOnly ? 'cursor-default bg-gray-900/50' : ''
      }`}
      spellCheck="false"
    />
  );
};

export default LatexEditor;
