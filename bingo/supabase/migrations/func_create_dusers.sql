CREATE TABLE IF NOT EXISTS public.dusers (
    user_id UUID REFERENCES auth.users NOT NULL,
    email VARCHAR(255) UNIQUE,
    password VARCHAR(128) DEFAULT NULL,
    last_login TIMESTAMP DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_staff BOOLEAN DEFAULT FALSE,
    is_superuser BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (user_id)
);

ALTER TABLE public.dusers ENABLE ROW LEVEL SECURITY;

-- Create DUser on Auth User Creation
CREATE OR REPLACE FUNCTION
    public.create_duser()
    RETURNS TRIGGER AS 
    $$
    BEGIN
        INSERT INTO public.dusers (user_id, email, username)
        VALUES (
            NEW.id,
            NEW.email,
            split_part(NEW.email, '@', 1)
        );
        RETURN NEW;
    END;
    $$
    LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER
    on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE PROCEDURE
        public.create_duser();

-- Sync Admin Flags
CREATE OR REPLACE FUNCTION
    public.sync_admin_flags()
    RETURNS TRIGGER AS $$
    BEGIN
    IF NEW.is_super_admin = TRUE THEN
        UPDATE public.dusers
        SET is_staff = TRUE,
            is_superuser = TRUE
        WHERE user_id = NEW.id;
    ELSE
        UPDATE public.dusers
        SET is_staff = FALSE,
            is_superuser = FALSE
        WHERE user_id = NEW.id;
    END IF;

    RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER 
    on_auth_users_admin_flag_update
    AFTER UPDATE OF is_super_admin ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_admin_flags();
