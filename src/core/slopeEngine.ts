export function degreesToSlopePercent(angleDegrees: number): number {
  const angleRadians = angleDegrees * (Math.PI / 180);
  return Math.tan(angleRadians) * 100;
}

export function calculateSlopeFromAngles(input: {
  pitchDegrees: number;
  rollDegrees: number;
}): {
  uphillSlopePercent: number;
  sideSlopePercent: number;
  totalSlopePercent: number;
} {
  const uphillSlopePercent = degreesToSlopePercent(input.pitchDegrees);
  const sideSlopePercent = degreesToSlopePercent(input.rollDegrees);
  
  const totalSlopePercent = Math.sqrt(
    Math.pow(uphillSlopePercent, 2) + Math.pow(sideSlopePercent, 2)
  );

  return {
    uphillSlopePercent,
    sideSlopePercent,
    totalSlopePercent,
  };
}
