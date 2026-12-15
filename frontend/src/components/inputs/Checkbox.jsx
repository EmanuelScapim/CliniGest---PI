export default function Checkbox({ name, id, className, ...inputProps }) {
    return (
        <input
            type="checkbox"
            name={name}
            id={id}
            className={className}
            {...inputProps}
        />
    )
}