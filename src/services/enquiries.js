import { api } from './api';

export async function submitEnquiry({ customer = {}, items = [], name, email, phone, subject, message }) {
  const itemSummary = Array.isArray(items) && items.length
    ? items.map((item) => `${item.name || item.productName || item.productId || 'Product'} x ${item.qty || item.quantity || 1}`).join(', ')
    : '';
  const finalMessage = [message || customer.message, customer.address ? `Address: ${customer.address}` : '', customer.whatsapp ? `WhatsApp: ${customer.whatsapp}` : '', itemSummary ? `Products: ${itemSummary}` : ''].filter(Boolean).join('\n\n');
  const result = await api('/enquiries', {
    method: 'POST',
    body: {
      name: name || customer.name || 'Website visitor',
      email: email || customer.email || null,
      phone: phone || customer.phone || null,
      subject: subject || 'Website enquiry',
      message: finalMessage || 'I would like more information about our collection.',
    },
  });
  return { ...result, id: result?.enquiry?.enquiry_id, enquiryId: result?.enquiry?.enquiry_id };
}
export const fetchMyEnquiries = async () => [];
