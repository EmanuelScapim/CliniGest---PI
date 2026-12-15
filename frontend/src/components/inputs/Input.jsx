export default function Input({
    as = 'input',
    type,
    id,
    name,
    placeholder,
    label,
    className,
    wrapperClassName,
    wrapperStyle,
    labelStyle,
    inputRef,
    required = true,
    children,
    ...inputProps
}) {
    const styles = {
        label: {
            display: 'block',
            fontWeight: 'bold',
            color: '#333',
            margin: '1rem 0 .5rem'
        }
    };
    return (
        <div className={wrapperClassName} style={wrapperStyle}>
            {label && (
                <label htmlFor={id || name} style={{ ...styles.label, ...labelStyle }}>
                    {label}
                </label>
            )}
            {as === 'select' ? (
                <select
                    id={id}
                    name={name}
                    required={required}
                    className={className}
                    ref={inputRef}
                    {...inputProps}
                >
                    {children}
                </select>
            ) : (
                <input
                    type={type}
                    id={id}
                    name={name}
                    placeholder={placeholder}
                    required={required}
                    className={className}
                    ref={inputRef}
                    {...inputProps}
                />
            )}
        </div>
    )
}