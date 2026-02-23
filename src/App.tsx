import {useState, useEffect, useMemo, useRef} from 'react';
import {motion} from 'motion/react';
import {ChevronDown, ChevronUp, RefreshCcw, Info} from 'lucide-react';

export default function App() {
  // Input states
  const [vehicleTowingCapacity, setVehicleTowingCapacity] = useState<number | ''>('');
  const [vehiclePayloadCapacity, setVehiclePayloadCapacity] = useState<number | ''>('');
  const [trailerDryWeight, setTrailerDryWeight] = useState<number | ''>('');
  const [estimatedTrailerCargoWeight, setEstimatedTrailerCargoWeight] = useState<number | ''>('');
  const [totalPassengerWeight, setTotalPassengerWeight] = useState<number | ''>('');
  const [additionalVehicleCargoWeight, setAdditionalVehicleCargoWeight] = useState<number | ''>('');
  const [tongueWeightPercent, setTongueWeightPercent] = useState<number>(12);
  const [safetyBufferPercent, setSafetyBufferPercent] = useState<number>(10);

  // UI states
  const [howItWorksExpanded, setHowItWorksExpanded] = useState(false);
  const [showResetFeedback, setShowResetFeedback] = useState(false);

  // Check if optional fields are at their default values
  const areOptionalFieldsDefault = useMemo(() => {
    return (
      estimatedTrailerCargoWeight === '' &&
      totalPassengerWeight === '' &&
      additionalVehicleCargoWeight === '' &&
      tongueWeightPercent === 12 &&
      safetyBufferPercent === 10
    );
  }, [
    estimatedTrailerCargoWeight,
    totalPassengerWeight,
    additionalVehicleCargoWeight,
    tongueWeightPercent,
    safetyBufferPercent,
  ]);

  // Reset optional fields to defaults
  const resetOptionalFields = () => {
    setEstimatedTrailerCargoWeight('');
    setTotalPassengerWeight('');
    setAdditionalVehicleCargoWeight('');
    setTongueWeightPercent(12);
    setSafetyBufferPercent(10);
    setShowResetFeedback(true);
    setTimeout(() => setShowResetFeedback(false), 2000);
  };

  // Core calculations using useMemo for efficiency
  const calculations = useMemo(() => {
    const vtc = Number(vehicleTowingCapacity);
    const vpc = Number(vehiclePayloadCapacity);
    const tdw = Number(trailerDryWeight);
    const etcw = Number(estimatedTrailerCargoWeight);
    const tpw = Number(totalPassengerWeight);
    const avcw = Number(additionalVehicleCargoWeight);
    const twp = Number(tongueWeightPercent);
    const sbp = Number(safetyBufferPercent);

    // Check for required inputs
    if (vtc <= 0 || vpc <= 0 || tdw <= 0) {
      return null;
    }

    // A. Loaded trailer weight (GTW)
    const loadedTrailerWeight = tdw + etcw;

    // B. Tongue weight
    const tongueWeight = loadedTrailerWeight * (twp / 100);

    // C. Towing safety limit
    const towingSafetyLimit = vtc * (1 - sbp / 100);

    // D. Payload used
    const payloadUsed = tongueWeight + tpw + avcw;

    // E. Remaining payload
    const remainingPayload = vpc - payloadUsed;

    // F. Remaining towing margin
    const remainingTowingMargin = towingSafetyLimit - loadedTrailerWeight;

    return {
      loadedTrailerWeight,
      tongueWeight,
      towingSafetyLimit,
      payloadUsed,
      remainingPayload,
      remainingTowingMargin,
    };
  }, [
    vehicleTowingCapacity,
    vehiclePayloadCapacity,
    trailerDryWeight,
    estimatedTrailerCargoWeight,
    totalPassengerWeight,
    additionalVehicleCargoWeight,
    tongueWeightPercent,
    safetyBufferPercent,
  ]);

  // Status logic
  const status = useMemo(() => {
    if (!calculations) return {label: '', color: ''};

    const {remainingTowingMargin, remainingPayload, towingSafetyLimit} = calculations;

    const towingMarginPercent = (remainingTowingMargin / towingSafetyLimit) * 100;

    if (remainingTowingMargin < 0 || remainingPayload < 0) {
      return {label: 'Over limits', color: 'text-red-600'};
    } else if (towingMarginPercent < 10 || (remainingPayload >= 0 && remainingPayload < 200)) {
      return {label: 'Close to limits', color: 'text-yellow-600'};
    } else {
      return {label: 'Comfortable', color: 'text-green-600'};
    }
  }, [calculations]);

  return (
    <motion.div
      initial={{opacity: 0, y: 20}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.5}}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 p-4 flex items-center justify-center font-sans"
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2 text-center">
          Towing Capacity Safety Calculator
        </h1>
        <p className="text-md md:text-lg text-gray-600 mb-2 text-center">
          Real world towing and payload estimate with safety margins.
        </p>
        <p className="text-sm text-gray-500 mb-6 text-center italic">
          Not sure where to find a number? Tap the ⓘ icons.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Required Inputs */}
          <Input
            label="Vehicle towing capacity (lbs)"
            value={vehicleTowingCapacity}
            onChange={setVehicleTowingCapacity}
            min={0}
            required
            tooltip="Towing capacity is the maximum trailer weight your vehicle can pull. Find it in your owner’s manual or manufacturer towing guide. Online results vary by engine, drivetrain, and trim. Use the rating for your exact vehicle."
            warning={Number(vehicleTowingCapacity) > 25000 ? "Please verify this towing capacity. This value is unusually high for most consumer vehicles." : undefined}
          />
          <Input
            label="Vehicle payload capacity (lbs)"
            value={vehiclePayloadCapacity}
            onChange={setVehiclePayloadCapacity}
            min={0}
            required
            tooltip="Payload is how much weight your vehicle can carry inside it. It includes passengers, cargo, and trailer tongue weight. Look for the yellow Tire and Loading sticker in the driver door jamb. It will say, ‘The combined weight of occupants and cargo should never exceed ___ lbs.’"
            warning={Number(vehiclePayloadCapacity) > 5000 ? "Please verify this payload capacity. Most consumer vehicles have lower ratings." : undefined}
          />
          <Input
            label="Trailer dry weight (lbs)"
            value={trailerDryWeight}
            onChange={setTrailerDryWeight}
            min={0}
            required
            tooltip="Dry weight is the trailer weight empty, no water, no gear. Often listed on the trailer spec sheet or sticker. Real world towing uses loaded weight, not dry weight."
            warning={Number(trailerDryWeight) > 20000 ? "Please verify this trailer weight. This value is unusually high for most travel trailers." : undefined}
          />

          {/* Optional Inputs */}
          <Input
            label="Estimated trailer cargo weight (lbs)"
            value={estimatedTrailerCargoWeight}
            onChange={setEstimatedTrailerCargoWeight}
            min={0}
            tooltip="This is the weight of everything you add to the trailer. Gear, food, propane, water, batteries, accessories. If unsure, start with 500 to 1500 lbs for many campers, then adjust."
            warning={Number(estimatedTrailerCargoWeight) > 8000 ? "Please verify this cargo estimate. This seems higher than typical." : undefined}
          />
          <Input
            label="Total passenger weight in vehicle (lbs)"
            value={totalPassengerWeight}
            onChange={setTotalPassengerWeight}
            min={0}
            tooltip="Add the weight of all people riding in the vehicle. This counts against payload capacity."
            warning={Number(totalPassengerWeight) > 1200 ? "Please verify passenger weight. This seems unusually high." : undefined}
          />
          <Input
            label="Additional vehicle cargo weight (lbs)"
            value={additionalVehicleCargoWeight}
            onChange={setAdditionalVehicleCargoWeight}
            min={0}
            tooltip="Add cargo carried in the vehicle. Coolers, tools, luggage, hitch accessories, and anything in the SUV or truck bed. This counts against payload capacity."
            warning={Number(additionalVehicleCargoWeight) > 4000 ? "Please verify vehicle cargo weight. This seems unusually high." : undefined}
          />
          <Input
            label="Tongue weight percent"
            value={tongueWeightPercent}
            onChange={setTongueWeightPercent}
            min={8}
            max={15}
            step={0.5}
            tooltip="Tongue weight is the downward force the trailer puts on the hitch. Most bumper pull trailers are often 10% to 15%. Too low can cause sway, too high can overload payload. If unsure, use 12% as a starting point."
          />
          <Input
            label="Safety buffer percent"
            value={safetyBufferPercent}
            onChange={setSafetyBufferPercent}
            min={0}
            max={20}
            step={0.5}
            tooltip="This reduces your towing limit to add a safety margin. Many people use 10% to 15%. Increase the buffer for mountains, heat, high speeds, or high wind."
          />
        </div>

        <div className="flex flex-col items-end mb-6">
          <button
            onClick={resetOptionalFields}
            disabled={areOptionalFieldsDefault}
            className={`flex items-center space-x-1 text-sm transition-colors ${areOptionalFieldsDefault ? 'text-gray-400 cursor-not-allowed' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <RefreshCcw size={16} />
            <span>Reset optional fields</span>
          </button>
          <p className="text-xs text-gray-500 mt-1">
            Resets cargo, passengers, tongue percent, and safety buffer.
          </p>
          {showResetFeedback && (
            <motion.p
              initial={{opacity: 0, y: 5}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: 5}}
              transition={{duration: 0.3}}
              className="text-xs text-green-600 mt-2"
            >
              Optional fields reset.
            </motion.p>
          )}
        </div>

        {/* Results Section */}
        <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Results</h2>
          {!calculations ? (
            <p className="text-gray-500 italic text-center py-4">
              Enter your vehicle towing and payload ratings to see results.
            </p>
          ) : (
            <div className="space-y-3">
              <ResultItem
                label="Loaded trailer weight (GTW)"
                value={calculations.loadedTrailerWeight}
                unit="lbs"
              />
              <ResultItem
                label="Tongue weight (at chosen percent)"
                value={calculations.tongueWeight}
                unit="lbs"
              />
              <ResultItem
                label="Towing rating (user input)"
                value={Number(vehicleTowingCapacity)}
                unit="lbs"
              />
              <ResultItem
                label="Towing safety limit (after safety buffer)"
                value={calculations.towingSafetyLimit}
                unit="lbs"
              />
              <ResultItem
                label="Remaining towing margin"
                value={calculations.remainingTowingMargin}
                unit="lbs"
                statusColor={status.color}
              />
              <ResultItem
                label="Payload capacity (user input)"
                value={Number(vehiclePayloadCapacity)}
                unit="lbs"
              />
              <ResultItem
                label="Payload used (tongue + passengers + vehicle cargo)"
                value={calculations.payloadUsed}
                unit="lbs"
              />
              <ResultItem
                label="Remaining payload"
                value={calculations.remainingPayload}
                unit="lbs"
                statusColor={status.color}
              />
              <div className="pt-4 border-t border-gray-200 mt-4">
                <p className="text-lg font-bold flex items-center justify-between">
                  <span>Overall Status:</span>
                  <span className={`${status.color} text-xl`}>{status.label}</span>
                </p>
              </div>

              {/* Smart Warnings */}
              {calculations.tongueWeight > Number(vehiclePayloadCapacity) * 0.8 && (
                <p className="text-yellow-600 text-sm mt-3">
                  Warning: Tongue weight uses over 80% of your payload. Little capacity remains for passengers and cargo.
                </p>
              )}
              {calculations.payloadUsed > Number(vehiclePayloadCapacity) && (
                <p className="text-red-600 text-sm mt-3">
                  Warning: Estimated load exceeds payload capacity. Reduce cargo, passengers, or trailer weight.
                </p>
              )}
              {calculations.loadedTrailerWeight > calculations.towingSafetyLimit && (
                <p className="text-red-600 text-sm mt-3">
                  Warning: Estimated trailer weight exceeds your towing safety limit. Reduce trailer load or increase safety buffer.
                </p>
              )}
            </div>
          )}
        </div>

        {/* How this works section */}
        <div className="mt-8 border-t border-gray-200 pt-6">
          <button
            onClick={() => setHowItWorksExpanded(!howItWorksExpanded)}
            className="flex items-center justify-between w-full text-lg font-semibold text-gray-800 hover:text-gray-900 transition-colors"
          >
            How this works
            {howItWorksExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          {howItWorksExpanded && (
            <motion.div
              initial={{opacity: 0, height: 0}}
              animate={{opacity: 1, height: 'auto'}}
              exit={{opacity: 0, height: 0}}
              transition={{duration: 0.3, ease: 'easeInOut'}}
              className="mt-4 text-gray-700 space-y-3 leading-relaxed"
            >
              <p>
                <strong>Why loaded trailer weight matters:</strong> This is the actual weight of your trailer when it's ready to hit the road, including all cargo, water, and gear. It's crucial because your vehicle's towing capacity must exceed this number.
              </p>
              <p>
                <strong>Typical tongue weight range:</strong> Tongue weight is the downward force the trailer applies to your vehicle's hitch. It should typically be 10-15% of the loaded trailer weight for stable towing. Too little can cause sway, too high can overload your vehicle's payload.
              </p>
              <p>
                <strong>Why payload is often the limiting factor:</strong> Many people focus only on towing capacity, but payload capacity is equally, if not more, important. Payload includes everything in your vehicle: passengers, cargo, and the trailer's tongue weight. Exceeding payload can compromise handling, braking, and tire safety.
              </p>
              <p>
                <strong>What the safety buffer does:</strong> This calculator applies a percentage buffer to your vehicle's stated towing capacity. This helps account for real-world variables like hills, wind, road conditions, and the wear and tear on your vehicle, providing an extra margin of safety.
              </p>
            </motion.div>
          )}
        </div>

        {/* Important Disclaimer Section */}
        <div className="mt-8 p-5 bg-gray-50 border border-gray-200 rounded-xl">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Important Disclaimer</h3>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            This calculator provides general towing and payload estimates based on user entered values and common towing guidelines. It does not replace manufacturer specifications, professional inspection, or actual vehicle weight measurements.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            Vehicle ratings vary by trim level, equipment, modifications, and vehicle condition. Always confirm your towing capacity and payload using the manufacturer documentation and the labels inside your driver door. Safe towing depends on proper setup, load distribution, terrain, weather, and driving conditions.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            By using this tool, you acknowledge that you are responsible for verifying all ratings and making safe loading and towing decisions.
          </p>
        </div>



        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-gray-500 pt-6 border-t border-gray-200">
          <p>© 2026 Brandon Smith</p>
          <p>Educational use only.</p>
          <p>
            Part of the{' '}
            <a
              href="https://www.youtube.com/@AskGrandpaOfficial"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              Ask Grandpa YouTube channel
            </a>
          </p>
        </footer>
      </div>
    </motion.div>
  );
}

interface InputProps {
  label: string;
  value: number | '';
  onChange: (value: number | '') => void;
  min?: number;
  max?: number;
  step?: number;
  required?: boolean;
  tooltip?: string;
  warning?: string;
}

function Input({label, value, onChange, min = 0, max, step = 1, required, tooltip, warning}: InputProps) {
  const id = label.replace(/\s+/g, '-').toLowerCase();
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        setShowTooltip(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [tooltipRef]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      onChange('');
    } else {
      const numVal = Number(val);
      if (!isNaN(numVal)) {
        onChange(numVal);
      }
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const numVal = Number(e.target.value);
    if (required && numVal < min) {
      onChange(min);
    } else if (numVal < min) {
      onChange(min);
    } else if (max !== undefined && numVal > max) {
      onChange(max);
    }
  };

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
        {label} {required && <span className="text-red-500">*</span>}
        {tooltip && (
          <div className="relative ml-2" ref={tooltipRef}>
            <Info
              size={16}
              className="text-gray-400 cursor-pointer hover:text-gray-600"
              onMouseEnter={() => {
                if (window.innerWidth >= 768) setShowTooltip(true);
              }}
              onMouseLeave={() => {
                if (window.innerWidth >= 768) setShowTooltip(false);
              }}
              onClick={() => setShowTooltip(!showTooltip)}
            />
            {showTooltip && (
              <div className="absolute z-10 p-3 text-sm text-gray-700 bg-gray-100 rounded-lg shadow-lg
                          top-full mt-2 left-1/2 -translate-x-1/2 w-72 max-w-[90vw]
                          md:left-full md:ml-2 md:top-1/2 md:-translate-y-1/2 md:translate-x-0 md:mt-0 md:w-64 md:max-w-none">
                {tooltip.split('\n').map((line, i) => (
                  <p key={i} className="mb-1 last:mb-0">{line}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </label>
      <input
        id={id}
        type="number"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        min={min}
        max={max}
        step={step}
        required={required}
        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
      />
      {warning && (
        <p className="mt-1 text-xs text-amber-600">
          {warning}
        </p>
      )}
    </div>
  );
}

interface ResultItemProps {
  label: string;
  value: number;
  unit: string;
  statusColor?: string;
}

function ResultItem({label, value, unit, statusColor}: ResultItemProps) {
  return (
    <div className="flex justify-between items-center text-gray-700">
      <span className="font-medium">{label}:</span>
      <span className={`font-bold ${statusColor}`}>
        {value.toLocaleString(undefined, {maximumFractionDigits: 1})} {unit}
      </span>
    </div>
  );
}
