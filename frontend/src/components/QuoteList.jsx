import QuoteComponent from './QuoteComponent'
import Loader from './Loader'

const QuoteList = ({ dark, user, onSessionExpired, quotes, loading, error, onQuoteUpdated }) => {
  if (error) {
    return <p className="mt-10 text-center text-red-500">Error loading quotes. Please try again later.</p>
  }

  if (quotes.length === 0) {
    return (
      <div className="mt-10 text-center">
        {loading ? <Loader /> : <p>No quotes available. Try adding some!</p>}
      </div>
    )
  }

  return (
    <div className='mt-10 flex flex-col justify-center items-center gap-4 flex-wrap md:flex-row'>
      {quotes.map((quote) => (
        <div key={quote._id} className="quote-item">
          <QuoteComponent dark={dark} user={user} onSessionExpired={onSessionExpired} blockQuote={quote} loading={loading} error={error} onQuoteUpdated={onQuoteUpdated} />
        </div>
      ))}
    </div>
  )
}

export default QuoteList
