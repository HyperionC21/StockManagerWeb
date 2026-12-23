import * as React from 'react';
import { DataGrid } from '@mui/x-data-grid';
import { API_BASE_URL } from './constants.tsx';

const columns = [
  { field: 'ticker', headerName: 'Ticker', flex: 1.1, minWidth: 100 },
  { field: 'sector', headerName: 'Sector', flex: 1.2, minWidth: 110 },
  { field: 'country', headerName: 'Country', flex: 0.9, minWidth: 80 },
  { field: 'fx', headerName: 'FX', flex: 0.9, minWidth: 85 },
  { field: 'n_shares', headerName: '# Shares', flex: 0.9, minWidth: 85, type: 'number' },
  { field: 'price', headerName: 'Price', flex: 0.9, minWidth: 85, type: 'number' },
  {
    field: 'profit',
    headerName: 'Profit',
    flex: 1,
    minWidth: 95,
    type: 'number',
    renderCell: (params) => {
      const val = params.value;
      const color = val > 0 ? '#16a34a' : val < 0 ? '#dc2626' : '#111827';
      return <span style={{ color, fontWeight: 600 }}>{val}</span>;
    }
  },
  {
    field: 'profit_perc',
    headerName: 'Profit %',
    flex: 1,
    minWidth: 95,
    type: 'number',
    renderCell: (params) => {
      const val = params.value;
      const color = val > 0 ? '#16a34a' : val < 0 ? '#dc2626' : '#111827';
      return <span style={{ color, fontWeight: 600 }}>{val}%</span>;
    }
  },
  { field: 'total_fee', headerName: 'Fee', flex: 0.8, minWidth: 75, type: 'number' },
  { field: 'total_cost', headerName: 'Cost', flex: 1, minWidth: 95, type: 'number' },
  { field: 'value', headerName: 'Value', flex: 1, minWidth: 95, type: 'number' },
  {
    field: 'portfolio_perc',
    headerName: 'Portfolio %',
    flex: 0.9,
    minWidth: 85,
    type: 'number',
    renderCell: (params) => {
      return <span>{params.value}%</span>;
    }
  },
  { field: 'last_fetched', headerName: 'Last Fetched', flex: 1, minWidth: 110 },
];

function MyPortfolioTable() {
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`${API_BASE_URL}/portfolio_stats`)
      .then((response) => {
        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const rows_ = Object.keys(data['DT']).map((key) => ({
          id: key,
          ticker: data['TICKER'][key],
          sector: data['SECTOR'][key],
          country: data['COUNTRY'][key],
          fx: data['FX'][key],
          n_shares: data['N_SHARES'][key],
          price: data['PRICE'][key],
          profit: data['PROFIT'][key],
          profit_perc: data['PROFIT%'][key],
          total_fee: data['TOTAL_FEE'][key],
          total_cost: data['TOTAL_COST'][key],
          value: data['TOTAL_VALUE'][key],
          portfolio_perc: data['PORTFOLIO%'][key],
          last_fetched: data['LAST_FETCHED'] ? data['LAST_FETCHED'][key] : '',
        }));
        setRows(rows_);
      })
      .catch((error) => {
        console.error('Portfolio stats error:', error);
        setError('Failed to load portfolio data');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (error) return <div className="error-banner">{error}</div>;

  return (
    <div style={{ width: "100%" }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        autoHeight
        density="compact"
        getRowClassName={(params) =>
          params.indexRelativeToCurrentPage % 2 === 0 ? 'table-row-even' : 'table-row-odd'
        }
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 50 },
          },
          sorting: {
            sortModel: [{ field: 'value', sort: 'desc' }],
          },
        }}
        pageSizeOptions={[10, 25, 50]}
        disableRowSelectionOnClick
        sx={{
          border: '1px solid rgba(148, 163, 184, 0.3)',
          borderRadius: 3,
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f8fafc',
            color: '#111827',
            fontWeight: 600,
            borderBottom: '1px solid rgba(148, 163, 184, 0.3)'
          },
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid rgba(148, 163, 184, 0.15)'
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: 'rgba(59, 130, 246, 0.06)'
          },
          '& .table-row-even': {
            backgroundColor: '#f8fafc'
          },
          '& .table-row-odd': {
            backgroundColor: '#ffffff'
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: '1px solid rgba(148, 163, 184, 0.2)'
          }
        }}
      />
    </div>
  );
}

export default React.memo(MyPortfolioTable);
