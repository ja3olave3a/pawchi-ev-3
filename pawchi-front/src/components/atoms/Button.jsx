function Button({ type = 'button', onClick, children, disabled = false, className = 'btn' }) {
  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default Button;
