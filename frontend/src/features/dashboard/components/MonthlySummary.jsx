import { formatCurrency, formatMonth } from '../dashboardUtils'

function getDaysInMonth(monthValue) {
  const [year, month] = monthValue.split('-').map(Number)
  return new Date(year, month, 0).getDate()
}

export default function MonthlySummary({
  isLoading,
  month,
  totalAmount,
  totalCount,
}) {
  const daysInMonth = getDaysInMonth(month)
  const averagePerDay = daysInMonth > 0 ? totalAmount / daysInMonth : 0

  const cards = [
    {
      label: 'Tổng chi tiêu',
      value: formatCurrency(totalAmount),
      icon: '↗',
      tone: 'green',
    },
    {
      label: 'Số giao dịch',
      value: new Intl.NumberFormat('vi-VN').format(totalCount),
      icon: '#',
      tone: 'blue',
    },
    {
      label: 'Trung bình mỗi ngày',
      value: formatCurrency(averagePerDay),
      icon: '◷',
      tone: 'purple',
    },
  ]

  return (
    <section className="summary-section" aria-label={`Tổng quan ${formatMonth(month)}`}>
      {cards.map((card) => (
        <article className="summary-card" key={card.label}>
          <div className="summary-card-top">
            <span className="summary-card-label">{card.label}</span>
            <span className={`summary-card-icon ${card.tone}`} aria-hidden="true">
              {card.icon}
            </span>
          </div>
          <strong className="summary-card-value">
            {isLoading ? <span className="summary-skeleton" /> : card.value}
          </strong>
          <span className="summary-card-period">{formatMonth(month)}</span>
        </article>
      ))}
    </section>
  )
}