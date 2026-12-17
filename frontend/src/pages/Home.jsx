// Home.jsx
import QuoteComponent from '../components/QuoteComponent';

const Home = ({ dark, user, onSessionExpired, blockQuote, loading, error, onQuoteUpdated }) => {
  return (
    <section className={`flex flex-col items-center justify-center p-8 ${dark ? "bg-gray-800 text-white" : ""}`}>
      <h1 className="text-3xl font-bold mb-8">Welcome, user to QuotezApp</h1>

      <QuoteComponent dark={dark} user={user} onSessionExpired={onSessionExpired} blockQuote={blockQuote} loading={loading} error={error} onQuoteUpdated={onQuoteUpdated} />

    </section>
  );
};

export default Home;