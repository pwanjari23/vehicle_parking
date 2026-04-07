import { twMerge } from 'tailwind-merge'

export const Table = ({ headers, rows, className, selectable, onSelectAll, allSelected, selectedIds, onSelectRow }) => {
  return (
    <div className={twMerge('w-full overflow-x-auto overflow-y-visible', className)}>
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/50 sticky top-0 z-20 backdrop-blur-md">
            {selectable && (
              <th className="px-6 py-4 w-12">
                <input 
                  type="checkbox" 
                  checked={allSelected} 
                  onChange={onSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 transition-all cursor-pointer"
                />
              </th>
            )}
            {headers.map((header, idx) => (
              <th key={idx} className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, rowIdx) => {
            const isObject = !Array.isArray(row)
            const rowData = isObject ? row.cells : row
            
            // Extract row identifier
            const getRawText = (node) => {
              if (!node) return ''
              if (typeof node === 'string' || typeof node === 'number') return String(node)
              if (Array.isArray(node)) return node.map(getRawText).join('')
              if (node.props?.children) return getRawText(node.props.children)
              return ''
            }
            
            const rawId = String(isObject ? row.id : getRawText(rowData[0]).replace('#', ''))
            const isSelected = selectable && selectedIds?.includes(rawId)
            
            return (
              <tr key={rowIdx} className={twMerge(
                "hover:bg-slate-50/50 transition-colors group",
                isSelected && "bg-indigo-50/30"
              )}>
                {selectable && (
                  <td className="px-6 py-4">
                    <input 
                      type="checkbox" 
                      checked={isSelected}
                      onChange={() => onSelectRow(isObject ? row.id : row)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0 transition-all cursor-pointer"
                    />
                  </td>
                )}
                {rowData.map((cell, cellIdx) => (
                  <td key={cellIdx} className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                    {cell}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
