// src/utils/entityUpdater.js
import { data } from '@/api/dataClient';

export const updateContractEntities = async (submissionId, validatedData) => {
  const contractData = {};

  // Extract valid contract fields
  Object.entries(validatedData).forEach(([field, fieldData]) => {
    if (fieldData.is_valid) {
      contractData[field] = fieldData.value;
    }
  });

  contractData.form_submission_id = submissionId;

  // Create contract record
  const contract = await data.entities.Contract.create(contractData);

  const result = {
    contract_id: contract.id,
    updated_entities: ['contract'],
    property_linked: false,
    participant_linked: false
  };

  // Link property if address extracted
  if (validatedData.property_address?.is_valid) {
    // Find or create property
    const existingProperty = await data.entities.Property.filter({
      address: validatedData.property_address.value
    });

    if (existingProperty.length > 0) {
      // Link existing property
      await data.entities.Contract.update(contract.id, {
        property_id: existingProperty[0].id
      });
      result.property_linked = true;
    }
  }

  return result;
};