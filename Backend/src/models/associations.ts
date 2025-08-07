import VetPortfolio from './VetPortfolio';
import VetEducation from './VetEducation';
import VetExperience from './VetExperience';
import VetSkills from './VetSkills';
import VetCertifications from './VetCertifications';
import VetAchievements from './VetAchievements';
// Add other model imports as needed

// Set up associations
VetPortfolio.hasMany(VetEducation, { foreignKey: 'portfolioId', as: 'education' });
VetEducation.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolioEducation' });

VetPortfolio.hasMany(VetExperience, { foreignKey: 'portfolioId', as: 'experience' });
VetExperience.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolioExperience' });

VetPortfolio.hasMany(VetSkills, { foreignKey: 'portfolioId', as: 'skills' });
VetSkills.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolioSkills' });

VetPortfolio.hasMany(VetCertifications, { foreignKey: 'portfolioId', as: 'certifications' });
VetCertifications.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolioCertifications' });

VetPortfolio.hasMany(VetAchievements, { foreignKey: 'portfolioId', as: 'achievements' });
VetAchievements.belongsTo(VetPortfolio, { foreignKey: 'portfolioId', as: 'portfolioAchievements' });

// Add other associations here as needed