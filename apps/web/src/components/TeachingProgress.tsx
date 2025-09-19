import {
  TeachingStep,
} from '@djbuddy/shared';
import {
  getStepDisplayName,
  getStepDescription,
  getEducationalTips,
  getTeachingStepOrder,
} from '@/lib/ui-utils';

interface TeachingProgressProps {
  currentStep: TeachingStep;
  stepProgress: number;
  beginnerMode: boolean;
  educationalTips?: string[];
}

export function TeachingProgress({
  currentStep,
  stepProgress,
  beginnerMode,
  educationalTips,
}: TeachingProgressProps) {
  const allSteps = getTeachingStepOrder();
  const currentStepIndex = allSteps.indexOf(currentStep);
  const tips = educationalTips || getEducationalTips(currentStep);

  const getStepStatus = (step: TeachingStep, index: number) => {
    if (index < currentStepIndex) return 'completed';
    if (index === currentStepIndex) return 'current';
    return 'upcoming';
  };

  const getStepIcon = (step: TeachingStep, status: string) => {
    switch (step) {
      case TeachingStep.DRUMS:
        return '🥁';
      case TeachingStep.BASS:
        return '🎵';
      case TeachingStep.MELODY:
        return '🎹';
      case TeachingStep.RISER:
        return '📈';
      case TeachingStep.ENERGY_TWEAK:
        return '⚡';
      default:
        return '🎵';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 border-green-300 text-green-700';
      case 'current':
        return 'bg-blue-100 border-blue-300 text-blue-700';
      case 'upcoming':
        return 'bg-gray-100 border-gray-300 text-gray-500';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-500';
    }
  };

  const renderProgressBar = () => {
    const overallProgress = (currentStepIndex + stepProgress) / allSteps.length;

    return (
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Overall Progress</span>
          <span>{Math.round(overallProgress * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${overallProgress * 100}%` }}
          ></div>
        </div>
      </div>
    );
  };

  const renderStepList = () => {
    return (
      <div className="space-y-3">
        {allSteps.map((step: TeachingStep, index: number) => {
          const status = getStepStatus(step, index);
          const isCurrentStep = index === currentStepIndex;

          return (
            <div
              key={step}
              className={`
                p-3 rounded-lg border-2 transition-all
                ${getStatusColor(status)}
                ${isCurrentStep ? 'ring-2 ring-blue-200' : ''}
              `}
            >
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{getStepIcon(step, status)}</div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{getStepDisplayName(step)}</h4>
                    {status === 'completed' && (
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                    {status === 'current' && (
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-75"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-150"></div>
                      </div>
                    )}
                  </div>
                  {beginnerMode && (
                    <p className="text-xs mt-1 opacity-80">
                      {getStepDescription(step)}
                    </p>
                  )}
                  {isCurrentStep && stepProgress > 0 && (
                    <div className="mt-2">
                      <div className="w-full bg-white bg-opacity-50 rounded-full h-1">
                        <div
                          className="bg-current h-1 rounded-full transition-all duration-300"
                          style={{ width: `${stepProgress * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderEducationalTips = () => {
    if (!beginnerMode || !tips.length) return null;

    return (
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h4 className="font-medium text-yellow-800 mb-3 flex items-center">
          <span className="mr-2">💡</span>
          Learning Tips
        </h4>
        <ul className="space-y-2">
          {tips.map((tip, index) => (
            <li key={index} className="text-sm text-yellow-700 flex items-start">
              <span className="mr-2 text-yellow-500">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Teaching Progress
      </h3>

      {renderProgressBar()}
      {renderStepList()}
      {renderEducationalTips()}

      {beginnerMode && (
        <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-700">
            <strong>Beginner Mode:</strong> I'll guide you through each step with explanations
            and tips. You can turn this off in the settings if you want a faster experience.
          </p>
        </div>
      )}
    </div>
  );
}