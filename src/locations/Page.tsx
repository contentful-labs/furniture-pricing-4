import React, { useState } from 'react';
import { useSDK } from '@contentful/react-apps-toolkit';
import { PageExtensionSDK } from '@contentful/app-sdk';
import { Button, Form, FormControl, TextInput, Heading, Paragraph } from '@contentful/f36-components';

const PricingPage = () => {
  const sdk = useSDK<PageExtensionSDK>();
  const [chinaTariff, setChinaTariff] = useState('13.4');
  const [germanyTariff, setGermanyTariff] = useState('50');
  const [indiaTariff, setIndiaTariff] = useState('50');
  const [otherTariff, setOtherTariff] = useState('14.5');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdatePrices = async () => {
    setIsUpdating(true);
    try {
      const entries = await sdk.space.getEntries({ content_type: 'furnitureBlogPage' });

      const updateEntryPrices = entries.items.map(async (entry) => {
        let price = entry.fields.price['en-US'];
        const country = entry.fields.country['en-US'];

        let tariff = parseFloat(otherTariff);
        if (country === 'China') tariff = parseFloat(chinaTariff);
        else if (country === 'Germany') tariff = parseFloat(germanyTariff);
        else if (country === 'India') tariff = parseFloat(indiaTariff);

        const newPrice = price + (price * (tariff / 100));
        entry.fields.price['en-US'] = newPrice;
        return sdk.space.updateEntry(entry);
      });

      await Promise.all(updateEntryPrices);
      sdk.notifier.success('Prices updated successfully!');
    } catch (error) {
      sdk.notifier.error('Error updating prices: ' + error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Form>
      <Heading>Furniture Pricing Configuration</Heading>
      <Paragraph>Configure tariffs for each country and update prices.</Paragraph>
      <FormControl>
        <FormControl.Label>China Tariff (%)</FormControl.Label>
        <TextInput value={chinaTariff} onChange={(e) => setChinaTariff(e.target.value)} />
      </FormControl>

      <FormControl>
        <FormControl.Label>Germany Tariff (%)</FormControl.Label>
        <TextInput value={germanyTariff} onChange={(e) => setGermanyTariff(e.target.value)} />
      </FormControl>

      <FormControl>
        <FormControl.Label>India Tariff (%)</FormControl.Label>
        <TextInput value={indiaTariff} onChange={(e) => setIndiaTariff(e.target.value)} />
      </FormControl>

      <FormControl>
        <FormControl.Label>Other Countries Tariff (%)</FormControl.Label>
        <TextInput value={otherTariff} onChange={(e) => setOtherTariff(e.target.value)} />
      </FormControl>

      <Button onClick={handleUpdatePrices} isLoading={isUpdating} isDisabled={isUpdating}>Update Prices</Button>
    </Form>
  );
};

export default PricingPage;
