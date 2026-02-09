import { CommonModule, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { AutoNextDirective } from '../../directives/auto-next.directive';

@Component({
  selector: 'app-reactiveform',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, NgFor, AutoNextDirective],
  templateUrl: './reactiveform.component.html',
  styleUrl: './reactiveform.component.css'
})
export class ReactiveformComponent {

  private readonly STORAGE_KEY = 'application_form_data';

  applicationForm = new FormGroup({

    fName: new FormControl('', Validators.required),
    mName: new FormControl(''),
    lName: new FormControl('', Validators.required),
    fullName: new FormControl({ value: '', disabled: true }),

    gender: new FormControl('', Validators.required),
    dob: new FormControl('', Validators.required),
    bloodGroup: new FormControl(''),
    maritalStatus: new FormControl(''),

    address: new FormGroup({
      addressLine: new FormControl('', Validators.required),
      city: new FormControl('', Validators.required),
      state: new FormControl('', Validators.required),
      zipCode: new FormControl('', [Validators.required, Validators.pattern(/^[0-9]{6}$/)])
    }),

    medicalHistory: new FormGroup({
      allergies: new FormControl(''),
      chronicIllness: new FormControl('')
    }),

    insuranceDetails: new FormGroup({
      provider: new FormControl(''),
      policyNumber: new FormControl(''),
      expiryDate: new FormControl('')
    }),

    isWorking: new FormControl('No'),
    jobType: new FormControl(''),

    companyDetails: new FormGroup({
      companyName: new FormControl(''),
      companyPosition: new FormControl(''),
      companySalary: new FormControl('')
    }),

    businessDetails: new FormGroup({
      buinessType: new FormControl(''),
      businessName: new FormControl(''),
      annualIncome: new FormControl(''),
      address: new FormControl('')
    }),

    personalEmail: new FormControl('', [Validators.required, Validators.email]),
    buinessEmail: new FormControl('', Validators.email),

    contactList: new FormArray([]),
    loanList: new FormArray([]),
  });

  constructor() {
    this.addContact();
    this.addLoan();

    this.restoreFromStorage();
    this.setupFullNameAutoUpdate();
    this.setupWorkingToggle();
  }


  private setupFullNameAutoUpdate(): void {

    this.applicationForm.valueChanges.subscribe(() => {
      const f = this.applicationForm.get('fName')?.value || '';
      const m = this.applicationForm.get('mName')?.value || '';
      const l = this.applicationForm.get('lName')?.value || '';

      const fullName = [f, m, l].filter(v => v && v.trim()).join(' ');
      this.applicationForm.get('fullName')?.setValue(fullName, { emitEvent: false });
    });
  }

  private setupWorkingToggle(): void {
    this.applicationForm.get('isWorking')?.valueChanges.subscribe(value => {
      if (value === 'Yes') {
        this.toggleGroup('companyDetails', true, [
          'companyName',
          'companyPosition',
          'companySalary'
        ]);
        this.toggleGroup('businessDetails', false);
      } else {
        this.toggleGroup('businessDetails', true, [
          'buinessType',
          'businessName',
          'annualIncome'
        ]);
        this.toggleGroup('companyDetails', false);
      }
    });

    this.toggleGroup('companyDetails', false);
  }

  get isWorkingYes(): boolean {
    return this.applicationForm.get('isWorking')?.value === 'Yes';
  }

  get isWorkingNo(): boolean {
    return this.applicationForm.get('isWorking')?.value === 'No';
  }

  private toggleGroup(
    groupName: 'companyDetails' | 'businessDetails',
    enable: boolean,
    requiredFields: string[] = []
  ): void {

    const group = this.applicationForm.get(groupName) as FormGroup;

    Object.keys(group.controls).forEach(key => {

      const control = group.get(key);

      if (enable) {
        requiredFields.includes(key)
          ? control?.setValidators(Validators.required)
          : control?.clearValidators();
      } else {
        control?.clearValidators();
        control?.reset();
      }

      control?.updateValueAndValidity({ emitEvent: false });
    });

    enable
      ? group.enable({ emitEvent: false })
      : group.disable({ emitEvent: false });
  }


  get contacts(): FormArray {
    return this.applicationForm.get('contactList') as FormArray;
  }

  addContact(): void {
    this.contacts.push(
      new FormGroup({
        contactNumber: new FormControl('', [
          Validators.required,
          Validators.pattern(/^[0-9]{10}$/)
        ])
      })
    );
  }

  removeContact(index: number): void {
    this.contacts.removeAt(index);
  }

  get loans(): FormArray {
    return this.applicationForm.get('loanList') as FormArray;
  }

  addLoan(): void {
    this.loans.push(
      new FormGroup({
        loanType: new FormControl('', Validators.required),
        loanAmount: new FormControl('', Validators.required),
        bankName: new FormControl('')
      })
    );
  }

  removeLoan(index: number): void {
    this.loans.removeAt(index);
  }

  onMobileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
  }

  submit(): void {
    if (this.applicationForm.invalid) {
      this.applicationForm.markAllAsTouched();
      return;
    }

    const data = this.applicationForm.getRawValue();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    console.log('Saved to localStorage', data);
  }

  private restoreFromStorage(): void {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return;

    const data = JSON.parse(raw);
    this.applicationForm.patchValue(data);

    if (data.contactList?.length) {
      this.contacts.clear();
      data.contactList.forEach(() => this.addContact());
      this.contacts.patchValue(data.contactList);
    }

    if (data.loanList?.length) {
      this.loans.clear();
      data.loanList.forEach(() => this.addLoan());
      this.loans.patchValue(data.loanList);
    }
  }

  clearStorage(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.applicationForm.reset({ isWorking: 'No' });
    this.contacts.clear();
    this.loans.clear();
    this.addContact();
  }
}
