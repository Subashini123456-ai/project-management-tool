export const Progress = ({ value }) => (
  <div className="bar" title={`${value}% complete`}>
    <div className="bar-fill" style={{ width: `${value}%` }} />
  </div>
);
