import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { money } from '../utils/format';

export default function Dashboard() {
  const [range, setRange] = useState('month'); const [attempt, setAttempt] = useState(0); const [state, setState] = useState({ data: null, loading: true, error: '' });
  useEffect(() => { let live = true; setState(current => ({ ...current, loading: true, error: '' })); api.get('/stats', { params: { range } }).then(response => live && setState({ data: response.data.data, loading: false, error: '' })).catch(error => live && setState(current => ({ ...current, loading: false, error: error.message }))); return () => { live = false; }; }, [range, attempt]);
  const data = state.data; const max = Math.max(1, ...(data?.chart || []).map(item => item.revenue));
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">THỨC TỈNH PHONG CÁCH</span><h1>Chào bạn, cùng xem cửa hàng.</h1><p>Hoạt động FITZY được tổng hợp từ dữ liệu đơn hàng.</p></div><select className="select-control range-select" value={range} onChange={event => setRange(event.target.value)}><option value="day">30 ngày gần đây</option><option value="month">12 tháng gần đây</option><option value="year">5 năm gần đây</option></select></div>
    {state.error ? <div className="inline-error">{state.error} <button className="text-button" onClick={() => setAttempt(value => value + 1)}>Thử lại</button></div> : null}
    <div className="metric-grid">{[['Doanh thu thực tế', data ? money(data.revenue) : '—', 'Đơn chưa bị hủy'], ['Đơn hàng', data?.orderCount ?? '—', 'Trong khoảng đã chọn'], ['Khách hàng', data?.customerCount ?? '—', 'Tài khoản khách hàng'], ['Sản phẩm', data?.productCount ?? '—', 'Đang kinh doanh']].map(([label, value, sub], index) => <article className={`metric-card metric-${index}`} key={label}><div className="metric-top"><span>{label}</span><span className="metric-icon">{['↗', '▤', '♙', '◈'][index]}</span></div><strong>{state.loading && !data ? '…' : value}</strong><small>{sub}</small></article>)}</div>
    <div className="dashboard-grid"><section className="panel chart-panel"><header className="panel-heading"><div><h2>Doanh thu</h2><p>Chỉ ghi nhận đơn đã hoàn tất</p></div><span className="chart-legend"><i /> Doanh thu</span></header>{data?.chart?.length ? <div className="chart-area"><div className="chart-y"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0</span></div><div className="bars">{data.chart.map((item, index) => <div className="bar-column" key={item._id} title={`${item._id}: ${money(item.revenue)} · ${item.orders} đơn`}><div className="bar" style={{ height: `${Math.max(4, item.revenue / max * 100)}%`, opacity: 0.45 + (index / Math.max(data.chart.length, 1)) * 0.55 }} /><span>{item._id}</span></div>)}</div></div> : <div className="chart-empty">{state.loading ? 'Đang tải biểu đồ…' : 'Chưa có đơn hoàn tất trong khoảng thời gian này.'}</div>}</section>
      <section className="panel sold-products-panel">
        <header className="panel-heading">
          <div><h2>Sản phẩm đã bán</h2><p>Số lượng theo từng sản phẩm · toàn thời gian</p></div>
          <span className="panel-kicker">{data ? `${data.soldProducts?.length || 0} SẢN PHẨM` : 'CHI TIẾT'}</span>
        </header>
        <div className="sold-products-count"><strong>{state.loading && !data ? '…' : data ? new Intl.NumberFormat('vi-VN').format(data.soldProductCount || 0) : '—'}</strong><span>đã bán</span></div>
        <div className="sold-products-list">
          {state.loading && !data ? <div className="sold-products-state">Đang tải số liệu…</div> : state.error ? <div className="sold-products-state error-state">Không tải được danh sách sản phẩm.</div> : data?.soldProducts?.length ? <table className="sold-products-table">
            <thead><tr><th>Sản phẩm</th><th>Đã bán</th></tr></thead>
            <tbody>{data.soldProducts.map((product, index) => <tr key={product.productId || product.name}>
              <td><div className="sold-product-name"><span className="sold-product-rank">{index + 1}</span>{product.image ? <img src={product.image} alt="" /> : <span className="sold-product-placeholder">F</span>}<span title={product.name}>{product.name}</span></div></td>
              <td><strong>{new Intl.NumberFormat('vi-VN').format(product.quantity || 0)}</strong></td>
            </tr>)}</tbody>
          </table> : <div className="sold-products-state">Chưa có sản phẩm nào được ghi nhận đã bán.</div>}
        </div>
        <p className="sold-products-note">Chỉ cộng số lượng khi đơn chuyển sang đã giao thành công; đơn hủy hoặc chưa hoàn tất không được tính.</p>
      </section></div>
  </div>;
}
