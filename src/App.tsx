import { useState, useMemo } from 'react';
import { Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart } from 'recharts';
import { addDays, subDays, format, parseISO, isToday as isTodayFn, isFuture as isFutureFn } from 'date-fns';
import { useApiUtilizationsGetCollection } from './api/utilization/utilization';

function App() {
  const [selectedDate, setSelectedDate] = useState(() => {
    return format(new Date(), 'yyyy-MM-dd');
  });

  const tomorrow = addDays(parseISO(selectedDate), 1);
  const selectedDateObj = parseISO(selectedDate);
  const isToday = isTodayFn(selectedDateObj);
  const isFuture = isFutureFn(selectedDateObj);

  // Determine classification based on date:
  // 1 = Forecast (future), 2 = Current (today), 3 = Backcast (past)
  const classification = isFuture ? '1' : '2';

  const { data, isLoading, error } = useApiUtilizationsGetCollection(
    {
      point: '9', // Zuid-Holland
      type: '2', // Solar
      granularity: '3', // 10 minutes
      granularitytimezone: '1', // CET
      classification, // Dynamic: 1=Forecast, 2=Current, 3=Backcast
      activity: '1', // Providing
      'validfrom[after]': selectedDate,
      'validfrom[strictly_before]': format(tomorrow, 'yyyy-MM-dd'),
      itemsPerPage: 144, // 144 intervals per day for 10min granularity
    },
    {
      query: {
        placeholderData: (previousData) => previousData,
      },
      request: {
        headers: {
          accept: 'application/json',
        },
      },
    },
  );

  const utilizations = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const chartData = useMemo(() => {
    return utilizations.map((util) => ({
      time: util.validfrom
        ? new Date(util.validfrom).toLocaleTimeString('nl-NL', {
            hour: '2-digit',
            minute: '2-digit',
          })
        : '',
      capacity: util.capacity ? Number(util.capacity) : 0,
    }));
  }, [utilizations]);

  const totalVolume = useMemo(() => {
    return utilizations.reduce((sum, util) => sum + (util.volume ? Number(util.volume) : 0), 0);
  }, [utilizations]);

  const goToPreviousDay = () => {
    setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'));
  };

  const goToNextDay = () => {
    setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Zonne-energie Zuid-Holland</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
            Selecteer datum
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousDay}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              ← Vorige
            </button>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="block w-full max-w-xs px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={goToNextDay}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Volgende →
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            {isFuture ? '⚡ Voorspelling' : isToday ? '📊 Vandaag (bijna realtime)' : '📅 Historische data'}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoading && <div className="p-8 text-center text-gray-500">Zonne-energiegegevens laden...</div>}

          {error ? (
            <div className="p-8 text-center text-red-600">
              Fout bij het laden van gegevens: {error instanceof Error ? error.message : String(error)}
            </div>
          ) : null}

          {!isLoading && !error && utilizations.length === 0 && (
            <div className="p-8 text-center text-gray-500">Geen gegevens beschikbaar voor deze datum</div>
          )}

          {!isLoading && !error && utilizations.length > 0 && (
            <div className="p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Capaciteit zonne-energie</h2>
                <p className="text-sm text-gray-500">Totaal volume: {totalVolume.toLocaleString('nl-NL')} kWh</p>
              </div>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={chartData} margin={{ left: 40, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} interval={Math.floor(chartData.length / 12)} />
                  <YAxis
                    label={{ value: 'Capaciteit (kW)', angle: -90, position: 'insideLeft', offset: -20 }}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value: number) => value.toLocaleString('nl-NL')}
                  />
                  <Tooltip formatter={(value: number) => [`${value.toLocaleString('nl-NL')} kW`, 'Capaciteit']} />
                  <Area
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="capacity"
                    fill="#fbbf24"
                    fillOpacity={0.3}
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
