const STEPS = ['Received', 'Preparing', 'Ready', 'Collected']

function OrderStatus({ status }) {
  const index = STEPS.indexOf(status)

  return (
    <ol className="status-steps">
      {STEPS.map((step, stepIndex) => (
        <li key={step} className={stepIndex <= index ? 'done' : ''}>
          {stepIndex + 1}. {step}
        </li>
      ))}
    </ol>
  )
}

export default OrderStatus
