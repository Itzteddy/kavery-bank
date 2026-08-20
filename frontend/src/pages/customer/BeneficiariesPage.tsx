import React, { useEffect, useState, useCallback } from 'react';
import { beneficiaryService } from '../../services/beneficiaryService';
import { Beneficiary, BeneficiaryRequest } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { FormInput } from '../../components/ui/FormInput';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const emptyForm: BeneficiaryRequest = {
  beneficiaryName: '',
  accountNumber: '',
  ifscCode: '',
  bankName: '',
  nickname: '',
};

const BeneficiariesPage: React.FC = () => {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalElements, setTotalElements] = useState(0);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingBeneficiary, setEditingBeneficiary] = useState<Beneficiary | null>(null);
  const [formData, setFormData] = useState<BeneficiaryRequest>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Beneficiary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchBeneficiaries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await beneficiaryService.getBeneficiaries(0, 50);
      const list = Array.isArray(data) ? data : (data as any)?.content || [];
      setBeneficiaries(list);
      setTotalElements(list.length);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load beneficiaries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBeneficiaries();
  }, [fetchBeneficiaries]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.beneficiaryName.trim()) errors.beneficiaryName = 'Beneficiary name is required';
    if (!formData.accountNumber.trim()) errors.accountNumber = 'Account number is required';
    if (!formData.ifscCode.trim()) errors.ifscCode = 'IFSC code is required';
    else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) errors.ifscCode = 'Invalid IFSC format';
    if (!formData.bankName.trim()) errors.bankName = 'Bank name is required';
    if (!formData.nickname.trim()) errors.nickname = 'Nickname is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormChange = (field: keyof BeneficiaryRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const openAddModal = () => {
    setEditingBeneficiary(null);
    setFormData(emptyForm);
    setFormErrors({});
    setShowFormModal(true);
  };

  const openEditModal = (beneficiary: Beneficiary) => {
    setEditingBeneficiary(beneficiary);
    setFormData({
      beneficiaryName: beneficiary.beneficiaryName,
      accountNumber: beneficiary.accountNumber,
      ifscCode: beneficiary.ifscCode,
      bankName: beneficiary.bankName,
      nickname: beneficiary.nickname,
    });
    setFormErrors({});
    setShowFormModal(true);
  };

  const handleFormSubmit = async () => {
    if (!validate()) return;
    try {
      setSubmitting(true);
      if (editingBeneficiary) {
        await beneficiaryService.updateBeneficiary(editingBeneficiary.id, formData);
        toast.success('Beneficiary updated successfully');
      } else {
        await beneficiaryService.addBeneficiary(formData);
        toast.success('Beneficiary added successfully');
      }
      setShowFormModal(false);
      fetchBeneficiaries();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await beneficiaryService.deleteBeneficiary(deleteTarget.id);
      toast.success('Beneficiary deleted successfully');
      setDeleteTarget(null);
      fetchBeneficiaries();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to delete beneficiary');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (beneficiary: Beneficiary) => {
    try {
      await beneficiaryService.toggleStatus(beneficiary.id);
      toast.success(`Beneficiary ${beneficiary.status === 'ACTIVE' ? 'deactivated' : 'activated'}`);
      fetchBeneficiaries();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to toggle status');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchBeneficiaries} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Beneficiaries</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {totalElements} beneficiary(s) saved
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Beneficiary
        </button>
      </div>

      {beneficiaries.length === 0 ? (
        <EmptyState
          title="No Beneficiaries"
          description="You haven't added any beneficiaries yet. Add one to make transfers easier."
          icon={<Users className="w-8 h-8 text-gray-400" />}
          action={
            <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Your First Beneficiary
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {beneficiaries.map((b) => (
            <div
              key={b.id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-full flex items-center justify-center text-primary-600 dark:text-primary-400 font-semibold text-sm">
                    {b.nickname.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">{b.nickname}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{b.beneficiaryName}</p>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Account</span>
                  <span className="font-mono text-gray-900 dark:text-white">{b.accountNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">IFSC</span>
                  <span className="font-mono text-gray-900 dark:text-white">{b.ifscCode}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Bank</span>
                  <span className="text-gray-900 dark:text-white">{b.bankName}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => handleToggleStatus(b)}
                  className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
                >
                  {b.status === 'ACTIVE' ? (
                    <>
                      <ToggleRight className="w-4 h-4 text-green-500" />
                      Active
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-4 h-4 text-gray-400" />
                      Inactive
                    </>
                  )}
                </button>
                <div className="flex-1" />
                <button
                  onClick={() => openEditModal(b)}
                  className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                  title="Edit beneficiary"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteTarget(b)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Delete beneficiary"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingBeneficiary ? 'Edit Beneficiary' : 'Add Beneficiary'}
      >
        <div className="space-y-1">
          <FormInput
            label="Beneficiary Name"
            value={formData.beneficiaryName}
            onChange={(e) => handleFormChange('beneficiaryName', e.target.value)}
            error={formErrors.beneficiaryName}
            placeholder="Full name as per bank records"
          />
          <FormInput
            label="Account Number"
            value={formData.accountNumber}
            onChange={(e) => handleFormChange('accountNumber', e.target.value)}
            error={formErrors.accountNumber}
            placeholder="Bank account number"
          />
          <FormInput
            label="IFSC Code"
            value={formData.ifscCode}
            onChange={(e) => handleFormChange('ifscCode', e.target.value.toUpperCase())}
            error={formErrors.ifscCode}
            placeholder="e.g. SBIN0001234"
          />
          <FormInput
            label="Bank Name"
            value={formData.bankName}
            onChange={(e) => handleFormChange('bankName', e.target.value)}
            error={formErrors.bankName}
            placeholder="e.g. State Bank of India"
          />
          <FormInput
            label="Nickname"
            value={formData.nickname}
            onChange={(e) => handleFormChange('nickname', e.target.value)}
            error={formErrors.nickname}
            placeholder="Short name for easy reference"
          />
          <div className="flex gap-3 justify-end pt-4">
            <button onClick={() => setShowFormModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleFormSubmit} className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingBeneficiary ? 'Update Beneficiary' : 'Add Beneficiary'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Beneficiary"
        message={`Are you sure you want to delete "${deleteTarget?.nickname}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={deleting}
      />
    </div>
  );
};

export default BeneficiariesPage;
