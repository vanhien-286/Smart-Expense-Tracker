import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/useAuth'
import './LandingPage.css'

const CURRENT_YEAR = new Date().getFullYear()

const features = [
  {
    icon: '₫',
    title: 'Ghi chép chi tiêu',
    description: 'Lưu lại số tiền, danh mục và thời gian để biết các khoản chi đang đi đâu.',
  },
  {
    icon: '▤',
    title: 'Lập ngân sách',
    description: 'Đặt hạn mức tổng theo tháng, rồi tùy chọn chia một phần cho từng danh mục.',
  },
  {
    icon: '↗',
    title: 'Theo dõi dễ dàng',
    description: 'Xem tổng quan và tiến độ chi tiêu theo tháng để chủ động điều chỉnh.',
  },
]

export default function LandingPage() {
  const { token } = useAuth()
  const startPath = token ? '/dashboard' : '/register'

  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link className="landing-brand" to="/" aria-label="Sổ Chi Tiêu - Trang chủ">
          <span className="landing-brand-mark" aria-hidden="true">₫</span>
          <span>Sổ Chi Tiêu</span>
        </Link>

        <nav className="landing-nav" aria-label="Điều hướng trang giới thiệu">
          <a href="#tinh-nang">Tính năng</a>
          <a href="#cach-hoat-dong">Cách sử dụng</a>
        </nav>

        <div className="landing-header-actions">
          {token ? (
            <Link className="landing-button landing-button-primary" to="/dashboard">
              Vào tổng quan
            </Link>
          ) : (
            <>
              <Link className="landing-login-link" to="/login">Đăng nhập</Link>
              <Link className="landing-button landing-button-primary" to="/register">
                Tạo tài khoản
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">QUẢN LÝ TÀI CHÍNH CÁ NHÂN</p>
            <h1>Biết tiền của bạn đi đâu, mỗi ngày.</h1>
            <p className="landing-hero-description">
              Ghi chép khoản chi, đặt ngân sách theo tháng và theo dõi thói quen
              chi tiêu trong một nơi đơn giản, dễ dùng.
            </p>
            <div className="landing-hero-actions">
              <Link className="landing-button landing-button-primary" to={startPath}>
                {token ? 'Mở trang tổng quan' : 'Bắt đầu miễn phí'}
              </Link>
              <a className="landing-button landing-button-secondary" href="#tinh-nang">
                Khám phá tính năng
              </a>
            </div>
            <p className="landing-note">Bắt đầu từ những khoản chi nhỏ mỗi ngày.</p>
          </div>

          <section className="landing-preview" aria-label="Minh họa theo dõi ngân sách">
            <div className="landing-preview-heading">
              <div>
                <span className="landing-preview-label">BẢN MINH HỌA</span>
                <h2>Tổng quan tháng</h2>
              </div>
              <span className="landing-preview-month">Tháng này</span>
            </div>

            <div className="landing-preview-summary">
              <div>
                <span>Đã chi</span>
                <strong>4.250.000 ₫</strong>
              </div>
              <div>
                <span>Ngân sách tổng</span>
                <strong>10.000.000 ₫</strong>
              </div>
            </div>

            <div className="landing-preview-progress" aria-label="Đã dùng 43 phần trăm ngân sách">
              <span />
            </div>
            <p className="landing-preview-remaining">Còn lại 5.750.000 ₫ trong tháng</p>

            <div className="landing-preview-section-heading">
              <h3>Chi tiêu gần đây</h3>
              <span>Ví dụ</span>
            </div>
            <ul className="landing-expense-list">
              <li>
                <span className="landing-expense-icon">🍜</span>
                <span className="landing-expense-name"><strong>Bữa trưa</strong><small>Ăn uống · Hôm nay</small></span>
                <strong className="landing-expense-amount">85.000 ₫</strong>
              </li>
              <li>
                <span className="landing-expense-icon landing-expense-icon-blue">🚌</span>
                <span className="landing-expense-name"><strong>Đi xe buýt</strong><small>Di chuyển · Hôm qua</small></span>
                <strong className="landing-expense-amount">15.000 ₫</strong>
              </li>
              <li>
                <span className="landing-expense-icon landing-expense-icon-purple">📚</span>
                <span className="landing-expense-name"><strong>Mua sách</strong><small>Giáo dục · Hôm qua</small></span>
                <strong className="landing-expense-amount">120.000 ₫</strong>
              </li>
            </ul>
          </section>
        </section>

        <section className="landing-features" id="tinh-nang">
          <div className="landing-section-heading">
            <p className="landing-eyebrow">ĐỦ DÙNG, DỄ HIỂU</p>
            <h2>Mọi thứ cần thiết để quản lý chi tiêu</h2>
            <p>Tập trung vào những việc quan trọng, không làm quy trình thêm phức tạp.</p>
          </div>
          <div className="landing-feature-grid">
            {features.map((feature) => (
              <article className="landing-feature-card" key={feature.title}>
                <span className="landing-feature-icon" aria-hidden="true">{feature.icon}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-how" id="cach-hoat-dong">
          <div>
            <p className="landing-eyebrow">BẮT ĐẦU THẬT ĐƠN GIẢN</p>
            <h2>Ba bước để theo dõi chi tiêu</h2>
          </div>
          <ol>
            <li><span>1</span><div><strong>Tạo tài khoản</strong><p>Đăng ký để lưu dữ liệu chi tiêu của riêng bạn.</p></div></li>
            <li><span>2</span><div><strong>Ghi lại khoản chi</strong><p>Thêm số tiền, mô tả và danh mục cho mỗi giao dịch.</p></div></li>
            <li><span>3</span><div><strong>Xem lại ngân sách</strong><p>Đặt hạn mức tổng và chia theo danh mục nếu bạn muốn.</p></div></li>
          </ol>
        </section>

        <section className="landing-cta">
          <div>
            <h2>Sẵn sàng quản lý chi tiêu tốt hơn?</h2>
            <p>Bắt đầu ghi chép và theo dõi ngân sách của bạn ngay hôm nay.</p>
          </div>
          <Link className="landing-button landing-button-primary" to={startPath}>
            {token ? 'Vào trang tổng quan' : 'Tạo tài khoản miễn phí'}
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <Link className="landing-brand" to="/">
          <span className="landing-brand-mark" aria-hidden="true">₫</span>
          <span>Sổ Chi Tiêu</span>
        </Link>
        <p>© {CURRENT_YEAR} Sổ Chi Tiêu. Theo dõi chi tiêu rõ ràng hơn.</p>
      </footer>
    </div>
  )
}
