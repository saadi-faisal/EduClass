// A button that shows a spinner and is disabled while "loading" is true
export default function Button({ loading, loadingText = 'Please wait...', children, className = 'btn btn-primary', disabled, ...props }) {
  return (
    <button className={className} disabled={loading || disabled} {...props}>
      {loading ? (
        <>
          <span className="spinner spinner-sm"></span> {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
