import React from 'react';

interface SheetDataTableProps {
  data: string[][];
  onCellEdit?: (rowIndex: number, colIndex: number, value: string) => void;
  editable?: boolean;
}

export const SheetDataTable: React.FC<SheetDataTableProps> = ({
  data,
  onCellEdit,
  editable = false,
}) => {
  const handleCellChange = (
    rowIndex: number,
    colIndex: number,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (onCellEdit) {
      onCellEdit(rowIndex, colIndex, event.target.value);
    }
  };

  if (!data || data.length === 0) {
    return <div className="p-4 text-gray-500">No data available</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-gray-50">
            {data[0]?.map((header, index) => (
              <th
                key={index}
                className="border border-gray-300 px-4 py-2 text-left font-semibold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.slice(1).map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-gray-50">
              {row.map((cell, colIndex) => (
                <td key={colIndex} className="border border-gray-300 px-4 py-2">
                  {editable ? (
                    <input
                      type="text"
                      value={cell || ''}
                      onChange={(e) => handleCellChange(rowIndex + 1, colIndex, e)}
                      className="w-full p-1 border rounded focus:outline-none focus:border-blue-500"
                    />
                  ) : (
                    cell
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};