import { FaExclamationTriangle, FaTable } from 'react-icons/fa';

// The component takes three main props:
// 1. data: The array of objects (e.g., allAddFlight)
// 2. columns: An array defining headers and cell-rendering logic (see below)
// 3. caption: Optional table title
// 4. loading: Optional loading state
const ReusableTable = ({ data, columns, caption = 'Data Table', loading = false }) => {
  // Validate required props
  if (!columns || !Array.isArray(columns) || columns.length === 0) {
    console.error('ReusableTable: columns prop is required and must be an array');
    return (
      <div className="border border-red-300 rounded-lg bg-red-50 p-4 text-center">
        <FaExclamationTriangle className="text-red-500 text-3xl mx-auto mb-2" />
        <p className="text-red-700">Error: Table configuration is missing</p>
      </div>
    );
  }

  // Determine the header titles from the 'columns' prop
  const tableHeaders = columns.map((column) => column.header);

  return (
    <div className="overflow-x-auto border border-gray-300 rounded-lg shadow-md bg-white">
      <table className="min-w-full text-center align-middle border-collapse table-auto">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-[#f8f9fa] text-gray-700 uppercase text-sm">
          <tr>
            {tableHeaders.map((header) => (
              <th
                key={header}
                className="px-4 py-3 font-semibold border-b border-gray-300 whitespace-nowrap"
                scope="col"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={tableHeaders.length} className="py-8 text-gray-500">
                Loading {caption.toLowerCase()}...
              </td>
            </tr>
          ) : data && data.length > 0 ? (
            data.map((item, rowIndex) => (
              <tr
                key={item.id || item._id || rowIndex}
                className="hover:bg-gray-50 border-b border-gray-200 transition"
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={column.accessor || colIndex}
                    className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap"
                  >
                    {/* Safely render column content with error handling */}
                    {column.render ? (
                      <div>
                        {(() => {
                          try {
                            return column.render(item, rowIndex);
                          } catch (err) {
                            console.error(
                              `Error rendering column ${column.header}:`,
                              err
                            );
                            return <span className="text-red-500">Error</span>;
                          }
                        })()}
                      </div>
                    ) : (
                      <span>{item[column.accessor] || '-'}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={tableHeaders.length} className="py-8">
                <div className="flex flex-col items-center justify-center gap-2">
                  <FaTable className="text-3xl text-gray-300" />
                  <p className="text-gray-500">No {caption.toLowerCase()} available</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ReusableTable;