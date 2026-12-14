export default function Input({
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
        </div>
    )
}