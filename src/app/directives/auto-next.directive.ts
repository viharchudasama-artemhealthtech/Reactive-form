import { Directive, HostListener, Input } from '@angular/core';

@Directive({
    selector: '[appAutoNext]',
    standalone: true
})
export class AutoNextDirective {
    @Input('appAutoNext') nextElement?: HTMLElement;

    @HostListener('keyup', ['$event'])
    onKeyUp(event: KeyboardEvent) {
        const target = event.target as HTMLInputElement;

        // Shift on Enter key
        if (event.key === 'Enter') {
            this.moveNext();
            return;
        }

        // Shift on reaching Max Length (optional logic)
        const maxLength = target.getAttribute('maxlength');
        if (maxLength && target.value.length >= parseInt(maxLength, 10)) {
            this.moveNext();
        }
    }

    private moveNext() {
        if (this.nextElement) {
            this.nextElement.focus();
        }
    }
}
